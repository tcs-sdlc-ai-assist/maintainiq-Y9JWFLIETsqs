package com.maintainiq.service;

import com.maintainiq.exception.ConflictException;
import com.maintainiq.exception.ResourceNotFoundException;
import com.maintainiq.model.Asset;
import com.maintainiq.model.Location;
import com.maintainiq.model.dto.AssetRequest;
import com.maintainiq.model.dto.AssetResponse;
import com.maintainiq.repository.AssetRepository;
import com.maintainiq.repository.LocationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class AssetService {

    private final AssetRepository assetRepository;
    private final LocationRepository locationRepository;
    private final AdminAuditService adminAuditService;

    public AssetService(AssetRepository assetRepository,
                        LocationRepository locationRepository,
                        AdminAuditService adminAuditService) {
        this.assetRepository = assetRepository;
        this.locationRepository = locationRepository;
        this.adminAuditService = adminAuditService;
    }

    @Transactional
    public AssetResponse createAsset(AssetRequest req, Long userId) {
        assetRepository.findBySerialNumber(req.serialNumber()).ifPresent(existing -> {
            throw new ConflictException("Asset with serial number '" + req.serialNumber() + "' already exists");
        });

        Asset asset = new Asset(req.name(), req.serialNumber());
        asset.setWarrantyDate(req.warrantyDate());
        asset.setCriticality(req.criticality());
        asset.setServiceIntervalDays(req.serviceIntervalDays());

        if (req.locationId() != null) {
            Location location = locationRepository.findById(req.locationId())
                    .orElseThrow(() -> new ResourceNotFoundException("Location", req.locationId()));
            asset.setLocation(location);
        }

        Asset saved = assetRepository.save(asset);

        adminAuditService.logAction(userId, "CREATE_ASSET", "Asset", saved.getId(),
                Map.of("name", saved.getName(), "serialNumber", saved.getSerialNumber()));

        return AssetResponse.fromEntity(saved);
    }

    @Transactional
    public AssetResponse updateAsset(Long id, AssetRequest req, Long userId) {
        Asset asset = assetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Asset", id));

        if (!asset.getSerialNumber().equals(req.serialNumber())) {
            assetRepository.findBySerialNumber(req.serialNumber()).ifPresent(existing -> {
                throw new ConflictException("Asset with serial number '" + req.serialNumber() + "' already exists");
            });
        }

        asset.setName(req.name());
        asset.setSerialNumber(req.serialNumber());
        asset.setWarrantyDate(req.warrantyDate());
        asset.setCriticality(req.criticality());
        asset.setServiceIntervalDays(req.serviceIntervalDays());

        if (req.locationId() != null) {
            Location location = locationRepository.findById(req.locationId())
                    .orElseThrow(() -> new ResourceNotFoundException("Location", req.locationId()));
            asset.setLocation(location);
        } else {
            asset.setLocation(null);
        }

        Asset saved = assetRepository.save(asset);

        adminAuditService.logAction(userId, "UPDATE_ASSET", "Asset", saved.getId(),
                Map.of("name", saved.getName(), "serialNumber", saved.getSerialNumber()));

        return AssetResponse.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public AssetResponse getAsset(Long id) {
        Asset asset = assetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Asset", id));
        return AssetResponse.fromEntity(asset);
    }

    @Transactional(readOnly = true)
    public List<AssetResponse> listAssets() {
        return assetRepository.findAll()
                .stream()
                .map(AssetResponse::fromEntity)
                .toList();
    }
}
