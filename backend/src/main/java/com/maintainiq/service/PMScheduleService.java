package com.maintainiq.service;

import com.maintainiq.exception.ResourceNotFoundException;
import com.maintainiq.model.Asset;
import com.maintainiq.model.Checklist;
import com.maintainiq.model.PMSchedule;
import com.maintainiq.model.dto.PMScheduleRequest;
import com.maintainiq.model.dto.PMScheduleResponse;
import com.maintainiq.repository.AssetRepository;
import com.maintainiq.repository.ChecklistRepository;
import com.maintainiq.repository.PMScheduleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class PMScheduleService {

    private final PMScheduleRepository pmScheduleRepository;
    private final AssetRepository assetRepository;
    private final ChecklistRepository checklistRepository;
    private final AdminAuditService adminAuditService;

    public PMScheduleService(PMScheduleRepository pmScheduleRepository,
                             AssetRepository assetRepository,
                             ChecklistRepository checklistRepository,
                             AdminAuditService adminAuditService) {
        this.pmScheduleRepository = pmScheduleRepository;
        this.assetRepository = assetRepository;
        this.checklistRepository = checklistRepository;
        this.adminAuditService = adminAuditService;
    }

    @Transactional
    public PMScheduleResponse createPMSchedule(PMScheduleRequest req, Long userId) {
        Asset asset = assetRepository.findById(req.assetId())
                .orElseThrow(() -> new ResourceNotFoundException("Asset", req.assetId()));

        Checklist checklist = null;
        if (req.checklistId() != null) {
            checklist = checklistRepository.findById(req.checklistId())
                    .orElseThrow(() -> new ResourceNotFoundException("Checklist", req.checklistId()));
        }

        LocalDate nextDueDate = req.startDate().plusDays(req.intervalDays());

        PMSchedule schedule = new PMSchedule(asset, req.startDate(), req.intervalDays(), nextDueDate);
        schedule.setChecklist(checklist);
        PMSchedule saved = pmScheduleRepository.save(schedule);

        adminAuditService.logAction(userId, "CREATE_PM_SCHEDULE", "PMSchedule", saved.getId(),
                Map.of("assetId", asset.getId(), "intervalDays", saved.getIntervalDays()));

        return PMScheduleResponse.fromEntity(saved);
    }

    @Transactional
    public PMScheduleResponse updatePMSchedule(Long id, PMScheduleRequest req, Long userId) {
        PMSchedule schedule = pmScheduleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PMSchedule", id));

        Asset asset = assetRepository.findById(req.assetId())
                .orElseThrow(() -> new ResourceNotFoundException("Asset", req.assetId()));

        Checklist checklist = null;
        if (req.checklistId() != null) {
            checklist = checklistRepository.findById(req.checklistId())
                    .orElseThrow(() -> new ResourceNotFoundException("Checklist", req.checklistId()));
        }

        schedule.setAsset(asset);
        schedule.setStartDate(req.startDate());
        schedule.setIntervalDays(req.intervalDays());
        schedule.setNextDueDate(req.startDate().plusDays(req.intervalDays()));
        schedule.setChecklist(checklist);
        PMSchedule saved = pmScheduleRepository.save(schedule);

        adminAuditService.logAction(userId, "UPDATE_PM_SCHEDULE", "PMSchedule", saved.getId(),
                Map.of("assetId", asset.getId(), "intervalDays", saved.getIntervalDays()));

        return PMScheduleResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public PMScheduleResponse getPMSchedule(Long id) {
        PMSchedule schedule = pmScheduleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("PMSchedule", id));
        return PMScheduleResponse.fromEntity(schedule);
    }

    @Transactional(readOnly = true)
    public List<PMScheduleResponse> listPMSchedules() {
        return pmScheduleRepository.findAll()
                .stream()
                .map(PMScheduleResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PMScheduleResponse> getDueSchedules(LocalDate before) {
        return pmScheduleRepository.findByNextDueDateBefore(before)
                .stream()
                .map(PMScheduleResponse::fromEntity)
                .toList();
    }
}
