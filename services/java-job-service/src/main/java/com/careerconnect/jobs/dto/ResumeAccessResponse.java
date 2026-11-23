package com.careerconnect.jobs.dto;

import java.util.UUID;

public record ResumeAccessResponse(
    UUID applicationId, String url, String fileName, int expiresInSeconds) {}
