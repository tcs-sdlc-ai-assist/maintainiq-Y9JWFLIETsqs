package com.maintainiq.model.dto;

public record LoginResponse(
        String token,
        String role,
        String username
) {
}
