package com.careerconnect.jobs.dto;

import java.time.Instant;
import java.util.UUID;

public record CompanyReviewResponse(
    UUID id,
    UUID companyId,
    UUID seekerId,
    Integer rating,
    String title,
    String body,
    Instant createdAt) {}
