package com.maintainiq.model.dto;

import com.maintainiq.model.AdminAuditLog;

import java.time.LocalDateTime;
import java.util.Map;

public record AdminAuditLogResponse(
        Long id,
        Long userId,
        String action,
        String entity,
        Long entityId,
        LocalDateTime timestamp,
        Map<String, Object> details
) {

    public static AdminAuditLogResponse fromEntity(AdminAuditLog log) {
        return new AdminAuditLogResponse(
                log.getId(),
                log.getUserId(),
                log.getAction(),
                log.getEntity(),
                log.getEntityId(),
                log.getTimestamp(),
                log.getDetails()
        );
    }
}
