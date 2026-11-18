package com.careerconnect.jobs.dto;

import com.careerconnect.jobs.entity.ApplicationStatus;
import java.time.Instant;
import java.util.UUID;

public record ApplicationResponse(
    UUID id,
    UUID jobId,
    String jobTitle,
    UUID seekerId,
    String resumeUrl,
    String coverLetter,
    ApplicationStatus status,
    Instant appliedAt,
    Instant updatedAt) {}
