package com.maintainiq.model.dto;

import com.maintainiq.model.Checklist;

import java.time.LocalDateTime;
import java.util.List;

public record ChecklistResponse(
        Long id,
        String name,
        List<String> items,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {

    public static ChecklistResponse fromEntity(Checklist checklist) {
        return new ChecklistResponse(
                checklist.getId(),
                checklist.getName(),
                checklist.getItems(),
                checklist.getCreatedAt(),
                checklist.getUpdatedAt()
        );
    }
}
