package com.maintainiq.model.dto;

import com.maintainiq.model.ReportExport;

import java.time.LocalDateTime;

public record ReportExportResponse(
        Long id,
        String reportType,
        String format,
        String url,
        Long requestedBy,
        LocalDateTime requestedAt
) {

    public static ReportExportResponse fromEntity(ReportExport export) {
        return new ReportExportResponse(
                export.getId(),
                export.getReportType(),
                export.getFormat(),
                export.getUrl(),
                export.getRequestedBy(),
                export.getRequestedAt()
        );
    }
}
