package com.aurorastream.recommendation.storage;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.UUID;

/**
 * Storage service managing real-time user tag affinities (Redis Sorted Sets)
 * and seen videos history (Redis Sets).
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class UserAffinityStore {

    private static final Duration AFFINITY_TTL = Duration.ofDays(30);
    private static final Duration SEEN_VIDEOS_TTL = Duration.ofDays(7);

    private final StringRedisTemplate stringRedisTemplate;

    public void incrementTagAffinities(UUID userId, List<String> tags, double weight) {
        if (userId == null || tags == null || tags.isEmpty()) {
            return;
        }

        String key = "user:" + userId + ":affinities";
        for (String tag : tags) {
            if (tag != null && !tag.isBlank()) {
                stringRedisTemplate.opsForZSet().incrementScore(key, tag.toLowerCase().trim(), weight);
            }
        }
        stringRedisTemplate.expire(key, AFFINITY_TTL);
        log.debug("Incremented tag affinities for userId={} tags={} weight={}", userId, tags, weight);
    }

    public List<String> getTopUserTags(UUID userId, int count) {
        if (userId == null || count <= 0) {
            return Collections.emptyList();
        }

        String key = "user:" + userId + ":affinities";
        Set<String> topTags = stringRedisTemplate.opsForZSet().reverseRange(key, 0, count - 1);
        if (topTags == null || topTags.isEmpty()) {
            return Collections.emptyList();
        }

        return new ArrayList<>(topTags);
    }

    public void recordSeenVideo(UUID userId, String videoId) {
        if (userId == null || videoId == null || videoId.isBlank()) {
            return;
        }

        String key = "user:" + userId + ":seen_videos";
        stringRedisTemplate.opsForSet().add(key, videoId);
        stringRedisTemplate.expire(key, SEEN_VIDEOS_TTL);
        log.debug("Recorded seen video for userId={} videoId={}", userId, videoId);
    }

    public Set<String> getSeenVideoIds(UUID userId) {
        if (userId == null) {
            return Collections.emptySet();
        }

        String key = "user:" + userId + ":seen_videos";
        Set<String> members = stringRedisTemplate.opsForSet().members(key);
        return members != null ? members : Collections.emptySet();
    }
}
