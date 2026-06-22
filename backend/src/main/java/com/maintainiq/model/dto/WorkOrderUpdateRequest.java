package com.maintainiq.model.dto;

import java.util.List;
import java.util.Map;

public record WorkOrderUpdateRequest(
        Integer laborTimeMinutes,
        List<Map<String, Object>> partsUsed,
        String workPerformed,
        List<String> photos,
        String completionNotes,
        boolean draft
) {
}
