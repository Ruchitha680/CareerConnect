package com.careerconnect.jobs.dto;

import com.careerconnect.jobs.entity.AuthorRole;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.UUID;

public record ApplicationNoteRequest(
    @NotNull UUID authorId, @NotNull AuthorRole authorRole, @NotBlank String note) {}
