package com.careerconnect.jobs.dto;

import java.time.Instant;
import java.util.UUID;

public record RecruiterResponse(
    UUID id, UUID companyId, UUID userId, String fullName, String title, Instant createdAt) {}
