package com.maintainiq.model.dto;

import jakarta.validation.constraints.NotBlank;

import java.time.LocalDate;

public record AssetRequest(
        @NotBlank String name,
        @NotBlank String serialNumber,
        Long locationId,
        LocalDate warrantyDate,
        @NotBlank String criticality,
        int serviceIntervalDays
) {
}
