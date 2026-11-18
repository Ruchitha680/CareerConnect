package com.careerconnect.jobs.dto;

import com.careerconnect.jobs.entity.AuthorRole;
import java.time.Instant;
import java.util.UUID;

public record ApplicationNoteResponse(
    UUID id,
    UUID applicationId,
    UUID authorId,
    AuthorRole authorRole,
    String note,
    Instant createdAt) {}
