package com.maintainiq.model.dto;

import jakarta.validation.constraints.NotBlank;

import java.util.List;

public record ChecklistRequest(
        @NotBlank String name,
        List<String> items
) {
}
