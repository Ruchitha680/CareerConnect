package com.careerconnect.jobs.service;

import com.careerconnect.jobs.dto.CompanyReviewRequest;
import com.careerconnect.jobs.dto.CompanyReviewResponse;
import com.careerconnect.jobs.dto.CompanyReviewsResponse;
import java.util.UUID;

public interface CompanyReviewService {

  CompanyReviewsResponse listForCompany(UUID companyId);

  CompanyReviewResponse create(UUID companyId, UUID seekerId, CompanyReviewRequest request);

  CompanyReviewResponse updateMine(UUID companyId, UUID seekerId, CompanyReviewRequest request);

  void deleteMine(UUID companyId, UUID seekerId);
}
