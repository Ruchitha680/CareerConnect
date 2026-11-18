package com.careerconnect.jobs.dto;

import com.careerconnect.jobs.entity.ApplicationStatus;
import jakarta.validation.constraints.NotNull;

public record ApplicationStatusRequest(@NotNull ApplicationStatus status) {}
