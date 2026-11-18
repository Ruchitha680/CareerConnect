package com.careerconnect.jobs.dto;

import java.time.Instant;
import java.util.UUID;

public record CompanyResponse(
    UUID id, String name, String website, String logoUrl, String description, Instant createdAt) {}
