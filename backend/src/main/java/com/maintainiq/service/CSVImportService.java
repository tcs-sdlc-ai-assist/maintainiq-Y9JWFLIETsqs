package com.maintainiq.service;

import com.maintainiq.exception.CSVImportException;
import com.maintainiq.exception.ResourceNotFoundException;
import com.maintainiq.model.Asset;
import com.maintainiq.model.ImportJob;
import com.maintainiq.model.Location;
import com.maintainiq.model.dto.ImportJobResponse;
import com.maintainiq.repository.AssetRepository;
import com.maintainiq.repository.ImportJobRepository;
import com.maintainiq.repository.LocationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class CSVImportService {

    private final AssetRepository assetRepository;
    private final ImportJobRepository importJobRepository;
    private final LocationRepository locationRepository;
    private final AdminAuditService adminAuditService;

    public CSVImportService(AssetRepository assetRepository,
                            ImportJobRepository importJobRepository,
                            LocationRepository locationRepository,
                            AdminAuditService adminAuditService) {
        this.assetRepository = assetRepository;
        this.importJobRepository = importJobRepository;
        this.locationRepository = locationRepository;
        this.adminAuditService = adminAuditService;
    }

    @Transactional
    public ImportJobResponse importAssets(InputStream csvStream, Long userId) {
        ImportJob importJob = new ImportJob(userId, "PROCESSING");
        importJob.setStartedAt(LocalDateTime.now());
        importJob = importJobRepository.save(importJob);

        List<String> rowErrors = new ArrayList<>();
        List<Asset> validAssets = new ArrayList<>();

        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(csvStream, StandardCharsets.UTF_8))) {

            String headerLine = reader.readLine();
            if (headerLine == null || headerLine.isBlank()) {
                throw new CSVImportException("CSV file is empty or missing header");
            }

            String line;
            int rowNumber = 1;
            while ((line = reader.readLine()) != null) {
                rowNumber++;
                if (line.isBlank()) {
                    continue;
                }

                String[] columns = line.split(",", -1);
                if (columns.length < 6) {
                    rowErrors.add("Row " + rowNumber + ": expected 6 columns but found " + columns.length);
                    continue;
                }

                String name = columns[0].trim();
                String serialNumber = columns[1].trim();
                String locationIdStr = columns[2].trim();
                String warrantyDateStr = columns[3].trim();
                String criticality = columns[4].trim();
                String serviceIntervalStr = columns[5].trim();

                List<String> fieldErrors = new ArrayList<>();

                if (name.isEmpty()) {
                    fieldErrors.add("name is required");
                }
                if (serialNumber.isEmpty()) {
                    fieldErrors.add("serial_number is required");
                }

                if (!fieldErrors.isEmpty()) {
                    rowErrors.add("Row " + rowNumber + ": " + String.join("; ", fieldErrors));
                    continue;
                }

                if (assetRepository.findBySerialNumber(serialNumber).isPresent()) {
                    rowErrors.add("Row " + rowNumber + ": asset with serial number '" + serialNumber + "' already exists");
                    continue;
                }

                Asset asset = new Asset(name, serialNumber);

                if (!locationIdStr.isEmpty()) {
                    try {
                        Long locationId = Long.parseLong(locationIdStr);
                        Location location = locationRepository.findById(locationId).orElse(null);
                        if (location != null) {
                            asset.setLocation(location);
                        } else {
                            rowErrors.add("Row " + rowNumber + ": location with id " + locationId + " not found");
                            continue;
                        }
                    } catch (NumberFormatException e) {
                        rowErrors.add("Row " + rowNumber + ": invalid location_id '" + locationIdStr + "'");
                        continue;
                    }
                }

                if (!warrantyDateStr.isEmpty()) {
                    try {
                        asset.setWarrantyDate(LocalDate.parse(warrantyDateStr));
                    } catch (DateTimeParseException e) {
                        rowErrors.add("Row " + rowNumber + ": invalid warranty_date '" + warrantyDateStr + "'");
                        continue;
                    }
                }

                if (!criticality.isEmpty()) {
                    asset.setCriticality(criticality);
                }

                if (!serviceIntervalStr.isEmpty()) {
                    try {
                        asset.setServiceIntervalDays(Integer.parseInt(serviceIntervalStr));
                    } catch (NumberFormatException e) {
                        rowErrors.add("Row " + rowNumber + ": invalid service_interval_days '" + serviceIntervalStr + "'");
                        continue;
                    }
                }

                validAssets.add(asset);
            }

        } catch (IOException e) {
            importJob.setStatus("FAILED");
            importJob.setCompletedAt(LocalDateTime.now());
            importJobRepository.save(importJob);
            throw new CSVImportException("Failed to read CSV file: " + e.getMessage());
        }

        if (!validAssets.isEmpty()) {
            assetRepository.saveAll(validAssets);
        }

        if (!rowErrors.isEmpty() && validAssets.isEmpty()) {
            importJob.setStatus("FAILED");
            importJob.setCompletedAt(LocalDateTime.now());
            importJobRepository.save(importJob);
            throw new CSVImportException("CSV import failed with errors", rowErrors);
        }

        importJob.setStatus(rowErrors.isEmpty() ? "COMPLETED" : "COMPLETED");
        importJob.setCompletedAt(LocalDateTime.now());
        ImportJob savedJob = importJobRepository.save(importJob);

        adminAuditService.logAction(userId, "IMPORT_ASSETS", "ImportJob", null,
                Map.of("jobId", savedJob.getId(),
                        "importedCount", validAssets.size(),
                        "errorCount", rowErrors.size()));

        return ImportJobResponse.fromEntity(savedJob);
    }

    @Transactional(readOnly = true)
    public ImportJobResponse getImportJob(String id) {
        ImportJob importJob = importJobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ImportJob not found with id " + id));
        return ImportJobResponse.fromEntity(importJob);
    }
}
