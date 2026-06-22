package com.maintainiq.service;

import com.maintainiq.exception.ResourceNotFoundException;
import com.maintainiq.model.SlaEscalation;
import com.maintainiq.model.WorkOrder;
import com.maintainiq.model.dto.SlaStatusResponse;
import com.maintainiq.repository.SlaEscalationRepository;
import com.maintainiq.repository.WorkOrderRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class SLAService {

    private final SlaEscalationRepository slaEscalationRepository;
    private final WorkOrderRepository workOrderRepository;

    public SLAService(SlaEscalationRepository slaEscalationRepository,
                      WorkOrderRepository workOrderRepository) {
        this.slaEscalationRepository = slaEscalationRepository;
        this.workOrderRepository = workOrderRepository;
    }

    @Transactional(readOnly = true)
    public SlaStatusResponse getSLAStatus(Long workOrderId) {
        WorkOrder workOrder = workOrderRepository.findById(workOrderId)
                .orElseThrow(() -> new ResourceNotFoundException("WorkOrder", workOrderId));

        boolean breached = false;
        String escalationReason = null;
        LocalDateTime escalatedAt = null;

        if (workOrder.getSlaDueDate() != null && LocalDateTime.now().isAfter(workOrder.getSlaDueDate())) {
            breached = true;
        }

        Optional<SlaEscalation> existingEscalation = slaEscalationRepository.findByWorkOrderId(workOrderId);
        if (existingEscalation.isPresent()) {
            SlaEscalation escalation = existingEscalation.get();
            breached = escalation.isBreached();
            escalationReason = escalation.getEscalationReason();
            escalatedAt = escalation.getEscalatedAt();
        }

        return new SlaStatusResponse(
                workOrder.getId(),
                workOrder.getSlaDueDate(),
                breached,
                escalationReason,
                escalatedAt
        );
    }

    @Transactional
    public void checkAndEscalate() {
        LocalDateTime now = LocalDateTime.now();

        List<String> nonClosedStatuses = List.of("OPEN", "ASSIGNED", "IN_PROGRESS", "PAUSED");
        List<WorkOrder> workOrders = workOrderRepository.findByStatusIn(nonClosedStatuses);

        for (WorkOrder workOrder : workOrders) {
            if (workOrder.getSlaDueDate() == null || !now.isAfter(workOrder.getSlaDueDate())) {
                continue;
            }

            Optional<SlaEscalation> existing = slaEscalationRepository.findByWorkOrderId(workOrder.getId());
            if (existing.isPresent()) {
                continue;
            }

            SlaEscalation escalation = new SlaEscalation(workOrder);
            escalation.setBreached(true);
            escalation.setEscalationReason("SLA due date breached. Due: " + workOrder.getSlaDueDate());
            escalation.setEscalatedAt(now);

            slaEscalationRepository.save(escalation);
        }
    }

    @Transactional(readOnly = true)
    public List<SlaEscalation> getManagerReviewQueue() {
        return slaEscalationRepository.findByBreachedTrue().stream()
                .filter(escalation -> escalation.getResolvedAt() == null)
                .toList();
    }

    @Transactional
    public void resolveEscalation(Long escalationId, Long managerId) {
        SlaEscalation escalation = slaEscalationRepository.findById(escalationId)
                .orElseThrow(() -> new ResourceNotFoundException("SlaEscalation", escalationId));

        escalation.setResolvedAt(LocalDateTime.now());
        escalation.setManagerId(managerId);

        slaEscalationRepository.save(escalation);
    }
}
