package com.maintainiq.model.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public record PMScheduleRequest(
        @NotNull Long assetId,
        @NotNull LocalDate startDate,
        @Min(1) int intervalDays,
        Long checklistId
) {
}
