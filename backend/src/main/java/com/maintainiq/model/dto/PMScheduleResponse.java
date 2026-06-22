package com.maintainiq.model.dto;

import com.maintainiq.model.PMSchedule;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record PMScheduleResponse(
        Long id,
        Long assetId,
        String assetName,
        LocalDate startDate,
        int intervalDays,
        Long checklistId,
        String checklistName,
        LocalDate nextDueDate,
        int version,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {

    public static PMScheduleResponse fromEntity(PMSchedule schedule) {
        Long assetId = null;
        String assetName = null;
        if (schedule.getAsset() != null) {
            assetId = schedule.getAsset().getId();
            assetName = schedule.getAsset().getName();
        }

        Long checklistId = null;
        String checklistName = null;
        if (schedule.getChecklist() != null) {
            checklistId = schedule.getChecklist().getId();
            checklistName = schedule.getChecklist().getName();
        }

        return new PMScheduleResponse(
                schedule.getId(),
                assetId,
                assetName,
                schedule.getStartDate(),
                schedule.getIntervalDays(),
                checklistId,
                checklistName,
                schedule.getNextDueDate(),
                schedule.getVersion(),
                schedule.getCreatedAt(),
                schedule.getUpdatedAt()
        );
    }
}
