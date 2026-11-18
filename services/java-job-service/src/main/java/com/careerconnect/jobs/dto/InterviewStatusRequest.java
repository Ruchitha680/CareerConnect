package com.careerconnect.jobs.dto;

import com.careerconnect.jobs.entity.InterviewStatus;
import jakarta.validation.constraints.NotNull;

public record InterviewStatusRequest(@NotNull InterviewStatus status) {}
