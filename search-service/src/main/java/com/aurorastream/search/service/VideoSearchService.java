package com.aurorastream.search.service;

import co.elastic.clients.elasticsearch._types.FieldValue;
import co.elastic.clients.elasticsearch._types.aggregations.Aggregation;
import co.elastic.clients.elasticsearch._types.aggregations.StringTermsBucket;
import co.elastic.clients.elasticsearch._types.query_dsl.BoolQuery;
import co.elastic.clients.elasticsearch._types.query_dsl.MultiMatchQuery;
import co.elastic.clients.elasticsearch._types.query_dsl.Query;
import com.aurorastream.search.document.VideoDocument;
import com.aurorastream.search.dto.response.SearchResponse;
import com.aurorastream.search.dto.response.SuggestionResponse;
import com.aurorastream.search.dto.response.VideoSearchHitResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.elasticsearch.client.elc.ElasticsearchAggregation;
import org.springframework.data.elasticsearch.client.elc.ElasticsearchAggregations;
import org.springframework.data.elasticsearch.client.elc.NativeQuery;
import org.springframework.data.elasticsearch.client.elc.NativeQueryBuilder;
import org.springframework.data.elasticsearch.core.ElasticsearchOperations;
import org.springframework.data.elasticsearch.core.SearchHits;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Service executing sub-50ms multi-field fuzzy search, faceted category aggregations,
 * and instant Edge N-gram autocomplete prefix suggestions against Elasticsearch 'videos_v2'.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class VideoSearchService {

    private final ElasticsearchOperations elasticsearchOperations;

    public SearchResponse search(String queryText, String category, List<String> tags, int page, int size) {
        NativeQueryBuilder queryBuilder = NativeQuery.builder();

        BoolQuery.Builder boolBuilder = new BoolQuery.Builder();

        // 1. Full-text multi-match search with fuzziness
        if (queryText != null && !queryText.trim().isEmpty()) {
            MultiMatchQuery multiMatch = MultiMatchQuery.of(m -> m
                    .query(queryText.trim())
                    .fields("title^3", "description", "channelName")
                    .fuzziness("AUTO")
            );
            boolBuilder.must(Query.of(q -> q.multiMatch(multiMatch)));
        } else {
            boolBuilder.must(Query.of(q -> q.matchAll(m -> m)));
        }

        // 2. Strict Filter criteria: Only READY status
        boolBuilder.filter(Query.of(q -> q.term(t -> t.field("status").value("READY"))));

        // 3. Category filter
        if (category != null && !category.trim().isEmpty()) {
            boolBuilder.filter(Query.of(q -> q.term(t -> t.field("category").value(category.trim()))));
        }

        // 4. Tags filter
        if (tags != null && !tags.isEmpty()) {
            List<FieldValue> tagValues = tags.stream()
                    .map(FieldValue::of)
                    .toList();
            boolBuilder.filter(Query.of(q -> q.terms(t -> t.field("tags").terms(v -> v.value(tagValues)))));
        }

        queryBuilder.withQuery(Query.of(q -> q.bool(boolBuilder.build())));

        // 5. Category terms aggregation
        Aggregation categoryAgg = Aggregation.of(a -> a.terms(t -> t.field("category").size(50)));
        queryBuilder.withAggregation("category_aggregations", categoryAgg);

        // 6. Pagination
        queryBuilder.withPageable(PageRequest.of(page, size));

        NativeQuery nativeQuery = queryBuilder.build();
        SearchHits<VideoDocument> searchHits = elasticsearchOperations.search(nativeQuery, VideoDocument.class);

        List<VideoSearchHitResponse> videos = searchHits.getSearchHits().stream()
                .map(hit -> {
                    VideoDocument doc = hit.getContent();
                    String hlsUrl = doc.getHlsMasterUrl();
                    if (hlsUrl != null && !hlsUrl.isBlank() && !hlsUrl.startsWith("http://") && !hlsUrl.startsWith("https://")) {
                        String cleanPath = hlsUrl.startsWith("/") ? hlsUrl.substring(1) : hlsUrl;
                        hlsUrl = "http://localhost:9000/aurora-hls-streams/" + cleanPath;
                    }
                    return new VideoSearchHitResponse(
                            doc.getId(),
                            doc.getChannelId(),
                            doc.getChannelName(),
                            doc.getTitle(),
                            doc.getDescription(),
                            doc.getCategory(),
                            doc.getTags(),
                            doc.getDurationSeconds(),
                            doc.getThumbnailUrl(),
                            hlsUrl,
                            doc.getViewCount(),
                            doc.getLikeCount(),
                            doc.getCreatedAt()
                    );
                })
                .toList();

        long totalHits = searchHits.getTotalHits();
        int totalPages = size > 0 ? (int) Math.ceil((double) totalHits / size) : 0;

        // 7. Parse category facets aggregation
        Map<String, Long> categoryFacets = new HashMap<>();
        if (searchHits.getAggregations() != null &&
                searchHits.getAggregations().aggregations() instanceof ElasticsearchAggregations elcAggregations) {
            ElasticsearchAggregation aggregation = elcAggregations.get("category_aggregations");
            if (aggregation != null && aggregation.aggregation().getAggregate().isSterms()) {
                List<StringTermsBucket> buckets =
                        aggregation.aggregation().getAggregate().sterms().buckets().array();
                for (StringTermsBucket bucket : buckets) {
                    categoryFacets.put(bucket.key().stringValue(), bucket.docCount());
                }
            }
        }

        return new SearchResponse(videos, totalHits, page, totalPages, categoryFacets);
    }

    public SuggestionResponse suggest(String prefix, int limit) {
        if (prefix == null || prefix.trim().isEmpty()) {
            return new SuggestionResponse("", Collections.emptyList());
        }

        String cleanedPrefix = prefix.trim();

        NativeQuery nativeQuery = NativeQuery.builder()
                .withQuery(q -> q.bool(b -> b
                        .must(m -> m.match(t -> t.field("title.suggest").query(cleanedPrefix)))
                        .filter(f -> f.term(t -> t.field("status").value("READY")))
                ))
                .withPageable(PageRequest.of(0, Math.max(1, Math.min(limit, 50))))
                .build();

        SearchHits<VideoDocument> searchHits = elasticsearchOperations.search(nativeQuery, VideoDocument.class);

        List<String> suggestions = searchHits.getSearchHits().stream()
                .map(hit -> hit.getContent().getTitle())
                .filter(title -> title != null && !title.isBlank())
                .distinct()
                .limit(limit)
                .toList();

        return new SuggestionResponse(cleanedPrefix, suggestions);
    }
}
