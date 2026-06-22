package com.maintainiq.model.dto;

import java.time.LocalDateTime;

public record SlaStatusResponse(
        Long workOrderId,
        LocalDateTime slaDueDate,
        boolean breached,
        String escalationReason,
        LocalDateTime escalatedAt
) {
}
