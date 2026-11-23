package com.careerconnect.jobs.dto;

import com.careerconnect.jobs.entity.JobStatus;
import jakarta.validation.constraints.NotNull;

public record JobStatusRequest(@NotNull JobStatus status) {}
