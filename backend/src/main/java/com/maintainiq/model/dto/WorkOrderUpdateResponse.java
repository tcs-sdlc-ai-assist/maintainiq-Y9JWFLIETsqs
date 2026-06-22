package com.maintainiq.model.dto;

import com.maintainiq.model.WorkOrderUpdate;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public record WorkOrderUpdateResponse(
        Long id,
        Long workOrderId,
        Integer laborTimeMinutes,
        List<Map<String, Object>> partsUsed,
        String workPerformed,
        List<String> photos,
        String completionNotes,
        boolean draft,
        Long updatedBy,
        LocalDateTime savedAt
) {

    public static WorkOrderUpdateResponse fromEntity(WorkOrderUpdate update) {
        return new WorkOrderUpdateResponse(
                update.getId(),
                update.getWorkOrder().getId(),
                update.getLaborTimeMinutes(),
                update.getPartsUsed(),
                update.getWorkPerformed(),
                update.getPhotos(),
                update.getCompletionNotes(),
                update.isDraft(),
                update.getUpdatedBy(),
                update.getSavedAt()
        );
    }
}
