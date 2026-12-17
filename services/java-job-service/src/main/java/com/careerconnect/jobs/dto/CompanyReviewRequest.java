package com.careerconnect.jobs.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record CompanyReviewRequest(
    @NotNull UUID seekerId,
    @NotNull @Min(1) @Max(5) Integer rating,
    String title,
    @NotBlank String body) {}
