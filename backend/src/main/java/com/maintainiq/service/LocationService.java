package com.maintainiq.service;

import com.maintainiq.exception.ResourceNotFoundException;
import com.maintainiq.model.Location;
import com.maintainiq.model.dto.LocationRequest;
import com.maintainiq.model.dto.LocationResponse;
import com.maintainiq.repository.LocationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class LocationService {

    private final LocationRepository locationRepository;
    private final AdminAuditService adminAuditService;

    public LocationService(LocationRepository locationRepository,
                           AdminAuditService adminAuditService) {
        this.locationRepository = locationRepository;
        this.adminAuditService = adminAuditService;
    }

    @Transactional
    public LocationResponse createLocation(LocationRequest req, Long userId) {
        Location location = new Location(req.name(), req.address());
        Location saved = locationRepository.save(location);

        adminAuditService.logAction(userId, "CREATE_LOCATION", "Location", saved.getId(),
                Map.of("name", saved.getName()));

        return LocationResponse.fromEntity(saved);
    }

    @Transactional
    public LocationResponse updateLocation(Long id, LocationRequest req, Long userId) {
        Location location = locationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Location", id));

        location.setName(req.name());
        location.setAddress(req.address());

        Location saved = locationRepository.save(location);

        adminAuditService.logAction(userId, "UPDATE_LOCATION", "Location", saved.getId(),
                Map.of("name", saved.getName()));

        return LocationResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public LocationResponse getLocation(Long id) {
        Location location = locationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Location", id));
        return LocationResponse.fromEntity(location);
    }

    @Transactional(readOnly = true)
    public List<LocationResponse> listLocations() {
        return locationRepository.findAll()
                .stream()
                .map(LocationResponse::fromEntity)
                .toList();
    }
}
