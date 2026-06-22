package com.maintainiq.service;

import com.maintainiq.exception.ResourceNotFoundException;
import com.maintainiq.model.WorkOrder;
import com.maintainiq.model.WorkOrderUpdate;
import com.maintainiq.model.dto.WorkOrderUpdateRequest;
import com.maintainiq.model.dto.WorkOrderUpdateResponse;
import com.maintainiq.repository.WorkOrderRepository;
import com.maintainiq.repository.WorkOrderUpdateRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TechnicianUpdateService {

    private final WorkOrderUpdateRepository workOrderUpdateRepository;
    private final WorkOrderRepository workOrderRepository;

    public TechnicianUpdateService(WorkOrderUpdateRepository workOrderUpdateRepository,
                                   WorkOrderRepository workOrderRepository) {
        this.workOrderUpdateRepository = workOrderUpdateRepository;
        this.workOrderRepository = workOrderRepository;
    }

    @Transactional
    public WorkOrderUpdateResponse saveUpdate(Long workOrderId, WorkOrderUpdateRequest request, Long technicianId) {
        WorkOrder workOrder = workOrderRepository.findById(workOrderId)
                .orElseThrow(() -> new ResourceNotFoundException("WorkOrder", workOrderId));

        WorkOrderUpdate update = new WorkOrderUpdate(workOrder);
        update.setLaborTimeMinutes(request.laborTimeMinutes());
        update.setPartsUsed(request.partsUsed());
        update.setWorkPerformed(request.workPerformed());
        update.setPhotos(request.photos());
        update.setCompletionNotes(request.completionNotes());
        update.setDraft(request.draft());
        update.setUpdatedBy(technicianId);

        WorkOrderUpdate saved = workOrderUpdateRepository.save(update);

        return WorkOrderUpdateResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public List<WorkOrderUpdateResponse> getUpdates(Long workOrderId) {
        return workOrderUpdateRepository.findByWorkOrderIdOrderBySavedAtDesc(workOrderId)
                .stream()
                .map(WorkOrderUpdateResponse::fromEntity)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<WorkOrderUpdateResponse> getDrafts(Long workOrderId) {
        return workOrderUpdateRepository.findByWorkOrderIdAndDraftTrue(workOrderId)
                .stream()
                .map(WorkOrderUpdateResponse::fromEntity)
                .toList();
    }
}
