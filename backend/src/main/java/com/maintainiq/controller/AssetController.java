package com.maintainiq.controller;

import com.maintainiq.model.User;
import com.maintainiq.model.dto.AssetRequest;
import com.maintainiq.model.dto.AssetResponse;
import com.maintainiq.model.dto.ImportJobResponse;
import com.maintainiq.service.AssetService;
import com.maintainiq.service.CSVImportService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/v1/assets")
public class AssetController {

    private final AssetService assetService;
    private final CSVImportService csvImportService;

    public AssetController(AssetService assetService, CSVImportService csvImportService) {
        this.assetService = assetService;
        this.csvImportService = csvImportService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AssetResponse> createAsset(@Valid @RequestBody AssetRequest request,
                                                     @AuthenticationPrincipal User user) {
        AssetResponse response = assetService.createAsset(request, user.getId());
        return ResponseEntity.created(URI.create("/api/v1/assets/" + response.id())).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AssetResponse> updateAsset(@PathVariable Long id,
                                                     @Valid @RequestBody AssetRequest request,
                                                     @AuthenticationPrincipal User user) {
        AssetResponse response = assetService.updateAsset(id, request, user.getId());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<AssetResponse> getAsset(@PathVariable Long id) {
        AssetResponse response = assetService.getAsset(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<AssetResponse>> listAssets() {
        List<AssetResponse> responses = assetService.listAssets();
        return ResponseEntity.ok(responses);
    }

    @PostMapping("/import")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ImportJobResponse> importAssets(@RequestParam("file") MultipartFile file,
                                                         @AuthenticationPrincipal User user) throws IOException {
        ImportJobResponse response = csvImportService.importAssets(file.getInputStream(), user.getId());
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(response);
    }
}
