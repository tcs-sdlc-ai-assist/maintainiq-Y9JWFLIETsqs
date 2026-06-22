package com.maintainiq.controller;

import com.maintainiq.model.User;
import com.maintainiq.model.dto.ChecklistRequest;
import com.maintainiq.model.dto.ChecklistResponse;
import com.maintainiq.service.ChecklistService;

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
@RequestMapping("/api/v1/checklists")
public class ChecklistController {

    private final ChecklistService checklistService;

    public ChecklistController(ChecklistService checklistService) {
        this.checklistService = checklistService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ChecklistResponse> createChecklist(@Valid @RequestBody ChecklistRequest request,
                                                             @AuthenticationPrincipal User user) {
        ChecklistResponse response = checklistService.createChecklist(request, user.getId());
        return ResponseEntity.created(URI.create("/api/v1/checklists/" + response.id())).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ChecklistResponse> updateChecklist(@PathVariable Long id,
                                                             @Valid @RequestBody ChecklistRequest request,
                                                             @AuthenticationPrincipal User user) {
        ChecklistResponse response = checklistService.updateChecklist(id, request, user.getId());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ChecklistResponse> getChecklist(@PathVariable Long id) {
        ChecklistResponse response = checklistService.getChecklist(id);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<ChecklistResponse>> listChecklists() {
        List<ChecklistResponse> responses = checklistService.listChecklists();
        return ResponseEntity.ok(responses);
    }
}
