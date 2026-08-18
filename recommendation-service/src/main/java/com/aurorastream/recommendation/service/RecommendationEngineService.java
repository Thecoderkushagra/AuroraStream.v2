package com.aurorastream.recommendation.service;

import co.elastic.clients.elasticsearch._types.FieldValue;
import co.elastic.clients.elasticsearch._types.query_dsl.BoolQuery;
import co.elastic.clients.elasticsearch._types.query_dsl.Query;
import com.aurorastream.recommendation.document.VideoDocument;
import com.aurorastream.recommendation.dto.response.RecommendedVideoResponse;
import com.aurorastream.recommendation.storage.UserAffinityStore;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.core.ElasticsearchOperations;
import org.springframework.data.elasticsearch.core.SearchHits;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * 2-Stage Recommendation Engine implementing candidate retrieval from Elasticsearch
 * and real-time in-memory decay scoring ranking:
 * FinalScore = (S_affinity * 0.45) + (ln(1 + views) * 0.25) + (e^(-lambda * delta_t) * 0.30)
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RecommendationEngineService {

    private static final double LAMBDA_DECAY = 0.015;
    private static final double WEIGHT_AFFINITY = 0.45;
    private static final double WEIGHT_POPULARITY = 0.25;
    private static final double WEIGHT_RECENCY = 0.30;

    private final ElasticsearchOperations elasticsearchOperations;
    private final UserAffinityStore userAffinityStore;

    public List<RecommendedVideoResponse> getPersonalizedFeed(UUID userId, int limit) {
        int targetLimit = Math.max(1, Math.min(limit, 50));

        if (userId == null) {
            log.debug("Unauthenticated user feed requested. Serving cold-start trending feed.");
            return getColdStartTrending(targetLimit);
        }

        // 1. Fetch top user tags from Redis
        List<String> topTags = userAffinityStore.getTopUserTags(userId, 5);
        if (topTags.isEmpty()) {
            log.debug("No tag affinities found for userId={}. Serving cold-start trending feed.", userId);
            return getColdStartTrending(targetLimit);
        }

        Set<String> topTagsSet = topTags.stream()
                .map(String::toLowerCase)
                .collect(Collectors.toSet());

        // 2. Fetch seen videos to exclude
        Set<String> seenVideoIds = userAffinityStore.getSeenVideoIds(userId);

        // 3. Stage 1: Candidate Retrieval from Elasticsearch
        BoolQuery.Builder boolQuery = new BoolQuery.Builder();

        // Must match at least one user top tag in tags or category
        BoolQuery.Builder tagOrCategoryQuery = new BoolQuery.Builder();
        for (String tag : topTags) {
            tagOrCategoryQuery.should(Query.of(q -> q.term(t -> t.field("tags").value(tag.toLowerCase()))));
            tagOrCategoryQuery.should(Query.of(q -> q.term(t -> t.field("category").value(tag))));
        }
        tagOrCategoryQuery.minimumShouldMatch("1");
        boolQuery.must(Query.of(q -> q.bool(tagOrCategoryQuery.build())));

        // Filter by READY status
        boolQuery.filter(Query.of(q -> q.term(t -> t.field("status").value("READY"))));

        // Exclude seen videos
        if (!seenVideoIds.isEmpty()) {
            List<FieldValue> seenFieldValues = seenVideoIds.stream()
                    .map(FieldValue::of)
                    .toList();
            boolQuery.mustNot(Query.of(q -> q.terms(t -> t.field("id").terms(v -> v.value(seenFieldValues)))));
        }

        NativeQuery candidateQuery = NativeQuery.builder()
                .withQuery(Query.of(q -> q.bool(boolQuery.build())))
                .withPageable(PageRequest.of(0, 50))
                .build();

        SearchHits<VideoDocument> searchHits = elasticsearchOperations.search(candidateQuery, VideoDocument.class);
        List<VideoDocument> candidates = searchHits.getSearchHits().stream()
                .map(hit -> hit.getContent())
                .toList();

        // If candidates are empty, fallback to trending
        if (candidates.isEmpty()) {
            log.debug("No candidates retrieved from Stage 1 for userId={}. Falling back to trending.", userId);
            return getColdStartTrending(targetLimit);
        }

        // 4. Stage 2: In-Memory Scoring & Ranking
        LocalDateTime now = LocalDateTime.now();
        List<RecommendedVideoResponse> scoredResults = candidates.stream()
                .map(doc -> {
                    double score = computeFinalScore(doc, topTagsSet, now);
                    return mapToResponse(doc, score);
                })
                .sorted(Comparator.comparingDouble(RecommendedVideoResponse::score).reversed())
                .limit(targetLimit)
                .toList();

        return scoredResults;
    }

    public List<RecommendedVideoResponse> getColdStartTrending(int limit) {
        int targetLimit = Math.max(1, Math.min(limit, 50));

        NativeQuery trendingQuery = NativeQuery.builder()
                .withQuery(q -> q.bool(b -> b
                        .filter(f -> f.term(t -> t.field("status").value("READY")))
                ))
                .withSort(Sort.by(
                        Sort.Order.desc("viewCount"),
                        Sort.Order.desc("likeCount"),
                        Sort.Order.desc("createdAt")
                ))
                .withPageable(PageRequest.of(0, targetLimit))
                .build();

        SearchHits<VideoDocument> hits = elasticsearchOperations.search(trendingQuery, VideoDocument.class);
        LocalDateTime now = LocalDateTime.now();

        return hits.getSearchHits().stream()
                .map(hit -> {
                    VideoDocument doc = hit.getContent();
                    double score = computeFinalScore(doc, Collections.emptySet(), now);
                    return mapToResponse(doc, score);
                })
                .sorted(Comparator.comparingDouble(RecommendedVideoResponse::score).reversed())
                .toList();
    }

    public List<RecommendedVideoResponse> getRelatedVideos(String videoId, int limit) {
        int targetLimit = Math.max(1, Math.min(limit, 50));

        if (videoId == null || videoId.isBlank()) {
            return getColdStartTrending(targetLimit);
        }

        // 1. Fetch source video from Elasticsearch
        VideoDocument sourceDoc = elasticsearchOperations.get(videoId, VideoDocument.class);
        if (sourceDoc == null) {
            return getColdStartTrending(targetLimit);
        }

        Set<String> sourceTags = new HashSet<>();
        if (sourceDoc.getTags() != null) {
            sourceDoc.getTags().forEach(t -> sourceTags.add(t.toLowerCase()));
        }
        if (sourceDoc.getCategory() != null) {
            sourceTags.add(sourceDoc.getCategory().toLowerCase());
        }

        // 2. Query related candidates
        BoolQuery.Builder boolQuery = new BoolQuery.Builder();

        BoolQuery.Builder shouldQuery = new BoolQuery.Builder();
        if (sourceDoc.getCategory() != null && !sourceDoc.getCategory().isBlank()) {
            shouldQuery.should(Query.of(q -> q.term(t -> t.field("category").value(sourceDoc.getCategory()))));
        }
        if (sourceDoc.getTags() != null) {
            for (String tag : sourceDoc.getTags()) {
                shouldQuery.should(Query.of(q -> q.term(t -> t.field("tags").value(tag.toLowerCase()))));
            }
        }
        shouldQuery.minimumShouldMatch("1");
        boolQuery.must(Query.of(q -> q.bool(shouldQuery.build())));

        // Filter READY and exclude self
        boolQuery.filter(Query.of(q -> q.term(t -> t.field("status").value("READY"))));
        boolQuery.mustNot(Query.of(q -> q.term(t -> t.field("id").value(videoId))));

        NativeQuery relatedQuery = NativeQuery.builder()
                .withQuery(Query.of(q -> q.bool(boolQuery.build())))
                .withPageable(PageRequest.of(0, 30))
                .build();

        SearchHits<VideoDocument> hits = elasticsearchOperations.search(relatedQuery, VideoDocument.class);
        if (hits.isEmpty()) {
            return getColdStartTrending(targetLimit);
        }

        LocalDateTime now = LocalDateTime.now();
        return hits.getSearchHits().stream()
                .map(hit -> {
                    VideoDocument doc = hit.getContent();
                    double score = computeFinalScore(doc, sourceTags, now);
                    return mapToResponse(doc, score);
                })
                .sorted(Comparator.comparingDouble(RecommendedVideoResponse::score).reversed())
                .limit(targetLimit)
                .toList();
    }

    private double computeFinalScore(VideoDocument doc, Set<String> targetTags, LocalDateTime now) {
        // 1. Tag affinity overlap score S_affinity
        double sAffinity = 0.0;
        if (!targetTags.isEmpty()) {
            long matchCount = 0;
            if (doc.getTags() != null) {
                matchCount += doc.getTags().stream()
                        .filter(t -> targetTags.contains(t.toLowerCase()))
                        .count();
            }
            if (doc.getCategory() != null && targetTags.contains(doc.getCategory().toLowerCase())) {
                matchCount += 1;
            }
            sAffinity = matchCount;
        }

        // 2. Popularity score: ln(1 + views)
        long views = doc.getViewCount() != null ? doc.getViewCount() : 0L;
        double popularity = Math.log(1.0 + views);

        // 3. Recency decay: e^(-lambda * delta_t) where delta_t is hours
        double deltaHours = 0.0;
        if (doc.getCreatedAt() != null) {
            Duration duration = Duration.between(doc.getCreatedAt(), now);
            deltaHours = Math.max(0.0, duration.toMinutes() / 60.0);
        }
        double recency = Math.exp(-LAMBDA_DECAY * deltaHours);

        // 4. Combined Weighted Score
        return (sAffinity * WEIGHT_AFFINITY) + (popularity * WEIGHT_POPULARITY) + (recency * WEIGHT_RECENCY);
    }

    private RecommendedVideoResponse mapToResponse(VideoDocument doc, double score) {
        String hlsUrl = doc.getHlsMasterUrl();
        if (hlsUrl != null && !hlsUrl.isBlank() && !hlsUrl.startsWith("http://") && !hlsUrl.startsWith("https://")) {
            String cleanPath = hlsUrl.startsWith("/") ? hlsUrl.substring(1) : hlsUrl;
            hlsUrl = "http://localhost:9000/aurora-hls-streams/" + cleanPath;
        }

        return new RecommendedVideoResponse(
                doc.getId(),
                doc.getChannelId(),
                doc.getChannelName() != null ? doc.getChannelName() : "Creator",
                doc.getTitle(),
                doc.getCategory(),
                doc.getTags() != null ? doc.getTags() : Collections.emptyList(),
                doc.getDurationSeconds() != null ? doc.getDurationSeconds() : 0,
                doc.getThumbnailUrl(),
                hlsUrl,
                doc.getViewCount() != null ? doc.getViewCount() : 0L,
                doc.getLikeCount() != null ? doc.getLikeCount() : 0L,
                doc.getCreatedAt(),
                score
        );
    }
}
