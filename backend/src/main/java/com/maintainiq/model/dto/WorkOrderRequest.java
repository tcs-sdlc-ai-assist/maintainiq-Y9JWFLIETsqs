package com.maintainiq.model.dto;

import jakarta.validation.constraints.NotBlank;

public record WorkOrderRequest(
        Long locationId,
        Long assetId,
        String category,
        @NotBlank String urgency,
        @NotBlank String description,
        Long requesterId,
        String preferredContact
) {
}
