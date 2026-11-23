package com.careerconnect.jobs.dto;

import java.util.List;
import java.util.UUID;

public record RecruiterWorkspaceResponse(
    UUID recruiterId,
    long postings,
    long publishedPostings,
    long applicants,
    long interviews,
    List<ApplicationResponse> recentApplicants) {}
