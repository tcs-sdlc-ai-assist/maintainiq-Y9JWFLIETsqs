package com.maintainiq.controller;

import com.maintainiq.model.User;
import com.maintainiq.model.dto.LocationRequest;
import com.maintainiq.model.dto.LocationResponse;
import com.maintainiq.service.LocationService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/v1/locations")
public class LocationController {

    private final LocationService locationService;

    public LocationController(LocationService locationService) {
        this.locationService = locationService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LocationResponse> createLocation(@Valid @RequestBody LocationRequest request,
                                                           @AuthenticationPrincipal User user) {
        LocationResponse response = locationService.createLocation(request, user.getId());
        return ResponseEntity.created(URI.create("/api/v1/locations/" + response.id())).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LocationResponse> updateLocation(@PathVariable Long id,
                                                           @Valid @RequestBody LocationRequest request,
                                                           @AuthenticationPrincipal User user) {
        LocationResponse response = locationService.updateLocation(id, request, user.getId());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<LocationResponse> getLocation(@PathVariable Long id) {
        LocationResponse response = locationService.getLocation(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<LocationResponse>> listLocations() {
        List<LocationResponse> responses = locationService.listLocations();
        return ResponseEntity.ok(responses);
    }
}
