package com.maintainiq.model.dto;

import com.maintainiq.model.Asset;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record AssetResponse(
        Long id,
        String name,
        String serialNumber,
        Long locationId,
        String locationName,
        LocalDate warrantyDate,
        String criticality,
        int serviceIntervalDays,
        int version,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {

    public static AssetResponse fromEntity(Asset asset) {
        Long locId = null;
        String locName = null;
        if (asset.getLocation() != null) {
            locId = asset.getLocation().getId();
            locName = asset.getLocation().getName();
        }
        return new AssetResponse(
                asset.getId(),
                asset.getName(),
                asset.getSerialNumber(),
                locId,
                locName,
                asset.getWarrantyDate(),
                asset.getCriticality(),
                asset.getServiceIntervalDays(),
                asset.getVersion(),
                asset.getCreatedAt(),
                asset.getUpdatedAt()
        );
    }
}
