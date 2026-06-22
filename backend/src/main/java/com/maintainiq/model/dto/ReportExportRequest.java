package com.maintainiq.model.dto;

import jakarta.validation.constraints.NotBlank;

public record ReportExportRequest(
        @NotBlank String reportType,
        @NotBlank String format
) {
}
