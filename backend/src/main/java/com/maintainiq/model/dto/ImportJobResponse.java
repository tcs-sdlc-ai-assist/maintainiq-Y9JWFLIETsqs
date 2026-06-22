package com.maintainiq.model.dto;

import com.maintainiq.model.ImportJob;

import java.time.LocalDateTime;

public record ImportJobResponse(
        String id,
        Long userId,
        String status,
        LocalDateTime startedAt,
        LocalDateTime completedAt
) {

    public static ImportJobResponse fromEntity(ImportJob job) {
        return new ImportJobResponse(
                job.getId(),
                job.getUserId(),
                job.getStatus(),
                job.getStartedAt(),
                job.getCompletedAt()
        );
    }
}
