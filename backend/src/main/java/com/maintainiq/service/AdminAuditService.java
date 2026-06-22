package com.maintainiq.service;

import com.maintainiq.model.AdminAuditLog;
import com.maintainiq.model.dto.AdminAuditLogResponse;
import com.maintainiq.repository.AdminAuditLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class AdminAuditService {

    private final AdminAuditLogRepository adminAuditLogRepository;

    public AdminAuditService(AdminAuditLogRepository adminAuditLogRepository) {
        this.adminAuditLogRepository = adminAuditLogRepository;
    }

    @Transactional
    public void logAction(Long userId, String action, String entity, Long entityId, Map<String, Object> details) {
        AdminAuditLog log = new AdminAuditLog(userId, action, entity, entityId, details);
        adminAuditLogRepository.save(log);
    }

    @Transactional(readOnly = true)
    public List<AdminAuditLogResponse> getAuditLogs(LocalDateTime from, LocalDateTime to) {
        return adminAuditLogRepository.findByTimestampBetweenOrderByTimestampDesc(from, to)
                .stream()
                .map(AdminAuditLogResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AdminAuditLogResponse> getAuditLogsByUser(Long userId, LocalDateTime from, LocalDateTime to) {
        return adminAuditLogRepository.findByUserIdAndTimestampBetween(userId, from, to)
                .stream()
                .map(AdminAuditLogResponse::fromEntity)
                .toList();
    }
}
