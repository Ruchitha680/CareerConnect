package com.careerconnect.jobs.dto;

import com.careerconnect.jobs.entity.InterviewMode;
import com.careerconnect.jobs.entity.InterviewStatus;
import java.time.Instant;
import java.util.UUID;

public record InterviewResponse(
    UUID id,
    UUID applicationId,
    UUID jobId,
    String jobTitle,
    UUID seekerId,
    Instant scheduledAt,
    int durationMinutes,
    InterviewMode mode,
    String locationOrLink,
    String notes,
    InterviewStatus status,
    Instant createdAt,
    Instant updatedAt) {}
