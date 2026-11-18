package com.careerconnect.jobs.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record RecruiterRequest(
    @NotNull UUID companyId,
    @NotNull UUID userId,
    @NotBlank String fullName,
    String title) {}
