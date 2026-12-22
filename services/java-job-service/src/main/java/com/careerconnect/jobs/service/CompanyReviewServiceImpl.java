package com.careerconnect.jobs.service;

import com.careerconnect.jobs.dto.CompanyReviewRequest;
import com.careerconnect.jobs.dto.CompanyReviewResponse;
import com.careerconnect.jobs.dto.CompanyReviewsResponse;
import com.careerconnect.jobs.entity.Company;
import com.careerconnect.jobs.entity.CompanyReview;
import com.careerconnect.jobs.exception.ConflictException;
import com.careerconnect.jobs.exception.ResourceNotFoundException;
import com.careerconnect.jobs.mapper.DomainMapper;
import com.careerconnect.jobs.repository.CompanyRepository;
import com.careerconnect.jobs.repository.CompanyReviewRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CompanyReviewServiceImpl implements CompanyReviewService {

  private final CompanyReviewRepository reviewRepository;
  private final CompanyRepository companyRepository;
  private final DomainMapper mapper;

  public CompanyReviewServiceImpl(
      CompanyReviewRepository reviewRepository,
      CompanyRepository companyRepository,
      DomainMapper mapper) {
    this.reviewRepository = reviewRepository;
    this.companyRepository = companyRepository;
    this.mapper = mapper;
  }

  @Override
  @Transactional(readOnly = true)
  public CompanyReviewsResponse listForCompany(UUID companyId) {
    findCompany(companyId);
    List<CompanyReviewResponse> reviews =
        reviewRepository.findByCompanyIdOrderByCreatedAtDesc(companyId).stream()
            .map(mapper::toCompanyReviewResponse)
            .toList();
    Double average = reviewRepository.averageRating(companyId);
    double averageRating = average == null ? 0.0 : Math.round(average * 10.0) / 10.0;
    return new CompanyReviewsResponse(companyId, averageRating, reviews.size(), reviews);
  }

  @Override
  public CompanyReviewResponse create(UUID companyId, UUID seekerId, CompanyReviewRequest request) {
    Company company = findCompany(companyId);
    if (reviewRepository.existsByCompanyIdAndSeekerId(companyId, seekerId)) {
      throw new ConflictException("You have already reviewed this company");
    }
    CompanyReview review = mapper.toCompanyReview(request, company, seekerId);
    return mapper.toCompanyReviewResponse(reviewRepository.save(review));
  }

  @Override
  public CompanyReviewResponse updateMine(
      UUID companyId, UUID seekerId, CompanyReviewRequest request) {
    findCompany(companyId);
    CompanyReview review =
        reviewRepository
            .findByCompanyIdAndSeekerId(companyId, seekerId)
            .orElseThrow(() -> new ResourceNotFoundException("Review not found for this company"));
    review.setRating(request.rating());
    review.setTitle(request.title());
    review.setBody(request.body());
    return mapper.toCompanyReviewResponse(reviewRepository.save(review));
  }

  @Override
  public void deleteMine(UUID companyId, UUID seekerId) {
    findCompany(companyId);
    CompanyReview review = reviewRepository.findByCompanyIdAndSeekerId(companyId, seekerId)
        .orElseThrow(() -> new ResourceNotFoundException("Review not found for this company"));
    reviewRepository.delete(review);
  }

  private Company findCompany(UUID companyId) {
    return companyRepository
        .findById(companyId)
        .orElseThrow(() -> new ResourceNotFoundException("Company not found: " + companyId));
  }
}
