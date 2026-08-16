package com.aurorastream.recommendation.document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.elasticsearch.annotations.DateFormat;
import org.springframework.data.elasticsearch.annotations.Document;
import org.springframework.data.elasticsearch.annotations.Field;
import org.springframework.data.elasticsearch.annotations.FieldType;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Elasticsearch read-model entity mapping to 'videos_v2' for candidate retrieval and scoring.
 */
@Document(indexName = "videos_v2")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VideoDocument {

    @Id
    private String id;

    @Field(type = FieldType.Keyword)
    private String channelId;

    @Field(type = FieldType.Text)
    private String channelName;

    @Field(type = FieldType.Text)
    private String title;

    @Field(type = FieldType.Text)
    private String description;

    @Field(type = FieldType.Keyword)
    private String category;

    @Field(type = FieldType.Keyword)
    private List<String> tags;

    @Field(type = FieldType.Long)
    @Builder.Default
    private Long viewCount = 0L;

    @Field(type = FieldType.Long)
    @Builder.Default
    private Long likeCount = 0L;

    @Field(type = FieldType.Integer)
    @Builder.Default
    private Integer durationSeconds = 0;

    @Field(type = FieldType.Keyword, index = false)
    private String thumbnailUrl;

    @Field(type = FieldType.Keyword, index = false)
    private String hlsMasterUrl;

    @Field(type = FieldType.Date, format = DateFormat.date_hour_minute_second_millis)
    private LocalDateTime createdAt;

    @Field(type = FieldType.Keyword)
    private String status;
}
