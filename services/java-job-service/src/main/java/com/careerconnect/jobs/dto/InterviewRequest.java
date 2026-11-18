package com.careerconnect.jobs.dto;

import com.careerconnect.jobs.entity.InterviewMode;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.UUID;

public record InterviewRequest(
    @NotNull UUID applicationId,
    @NotNull Instant scheduledAt,
    @NotNull @Min(1) Integer durationMinutes,
    @NotNull InterviewMode mode,
    String locationOrLink,
    String notes) {}
