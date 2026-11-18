package com.careerconnect.jobs.dto;

import jakarta.validation.constraints.NotBlank;

public record CompanyRequest(@NotBlank String name, String website, String logoUrl, String description) {}
