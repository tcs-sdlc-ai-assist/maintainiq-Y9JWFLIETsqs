package com.maintainiq.model.dto;

import com.maintainiq.model.Location;

import java.time.LocalDateTime;

public record LocationResponse(
        Long id,
        String name,
        String address,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {

    public static LocationResponse fromEntity(Location location) {
        return new LocationResponse(
                location.getId(),
                location.getName(),
                location.getAddress(),
                location.getCreatedAt(),
                location.getUpdatedAt()
        );
    }
}
