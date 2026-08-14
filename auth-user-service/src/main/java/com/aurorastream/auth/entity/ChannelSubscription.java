package com.aurorastream.auth.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Channel subscription join entity linking a subscriber to a creator channel.
 */
@Entity
@Table(
        name = "channel_subscriptions",
        uniqueConstraints = @UniqueConstraint(
                name = "uq_subscriber_channel",
                columnNames = {"subscriber_id", "channel_id"}
        ),
        indexes = {
                @Index(name = "idx_channel_subscriptions_subscriber", columnList = "subscriber_id"),
                @Index(name = "idx_channel_subscriptions_channel", columnList = "channel_id")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChannelSubscription {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(name = "subscriber_id", nullable = false)
    private UUID subscriberId;

    @Column(name = "channel_id", nullable = false)
    private UUID channelId;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
