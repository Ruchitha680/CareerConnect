package com.careerconnect.jobs.dto;

import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record ApplicationRequest(
    @NotNull UUID jobId, @NotNull UUID seekerId, String resumeUrl, String coverLetter) {}
