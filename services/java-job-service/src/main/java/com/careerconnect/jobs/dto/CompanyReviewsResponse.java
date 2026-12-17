package com.careerconnect.jobs.dto;

import java.util.List;
import java.util.UUID;

public record CompanyReviewsResponse(
    UUID companyId,
    double averageRating,
    long reviewCount,
    List<CompanyReviewResponse> reviews) {}
