package com.maintainiq.service;

import com.maintainiq.exception.ResourceNotFoundException;
import com.maintainiq.model.Checklist;
import com.maintainiq.model.dto.ChecklistRequest;
import com.maintainiq.model.dto.ChecklistResponse;
import com.maintainiq.repository.ChecklistRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class ChecklistService {

    private final ChecklistRepository checklistRepository;
    private final AdminAuditService adminAuditService;

    public ChecklistService(ChecklistRepository checklistRepository,
                            AdminAuditService adminAuditService) {
        this.checklistRepository = checklistRepository;
        this.adminAuditService = adminAuditService;
    }

    @Transactional
    public ChecklistResponse createChecklist(ChecklistRequest req, Long userId) {
        Checklist checklist = new Checklist(req.name(), req.items());
        Checklist saved = checklistRepository.save(checklist);

        adminAuditService.logAction(userId, "CREATE_CHECKLIST", "Checklist", saved.getId(),
                Map.of("name", saved.getName()));

        return ChecklistResponse.fromEntity(saved);
    }

    @Transactional
    public ChecklistResponse updateChecklist(Long id, ChecklistRequest req, Long userId) {
        Checklist checklist = checklistRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Checklist", id));

        checklist.setName(req.name());
        checklist.setItems(req.items());
        Checklist saved = checklistRepository.save(checklist);

        adminAuditService.logAction(userId, "UPDATE_CHECKLIST", "Checklist", saved.getId(),
                Map.of("name", saved.getName()));

        return ChecklistResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public ChecklistResponse getChecklist(Long id) {
        Checklist checklist = checklistRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Checklist", id));
        return ChecklistResponse.fromEntity(checklist);
    }

    @Transactional(readOnly = true)
    public List<ChecklistResponse> listChecklists() {
        return checklistRepository.findAll()
                .stream()
                .map(ChecklistResponse::fromEntity)
                .toList();
    }
}
