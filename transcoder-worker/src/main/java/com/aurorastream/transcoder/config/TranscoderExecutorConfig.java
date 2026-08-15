package com.aurorastream.transcoder.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;
import java.util.concurrent.ThreadPoolExecutor;

/**
 * Dedicated bounded platform thread pool for CPU-bound FFmpeg transcoding tasks.
 * Prevents CPU exhaustion and virtual thread starvation during media encoding.
 */
@Configuration
@RequiredArgsConstructor
public class TranscoderExecutorConfig {

    private final TranscoderProperties transcoderProperties;

    @Bean(name = "transcoderTaskExecutor")
    public Executor transcoderTaskExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        int cores = Math.max(2, Runtime.getRuntime().availableProcessors());
        int configuredMax = transcoderProperties.getMaxConcurrentJobs();

        executor.setCorePoolSize(configuredMax);
        executor.setMaxPoolSize(Math.max(configuredMax, cores));
        executor.setQueueCapacity(50);
        executor.setThreadNamePrefix("transcoder-worker-");
        executor.setRejectedExecutionHandler(new ThreadPoolExecutor.CallerRunsPolicy());
        executor.setWaitForTasksToCompleteOnShutdown(true);
        executor.setAwaitTerminationSeconds(60);
        executor.initialize();
        return executor;
    }
}
