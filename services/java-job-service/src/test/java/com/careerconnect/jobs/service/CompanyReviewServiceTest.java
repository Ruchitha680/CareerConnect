package com.careerconnect.jobs.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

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
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CompanyReviewServiceTest {

  @Mock private CompanyReviewRepository reviewRepository;
  @Mock private CompanyRepository companyRepository;

  private CompanyReviewService service;

  @BeforeEach
  void setUp() {
    service = new CompanyReviewServiceImpl(reviewRepository, companyRepository, new DomainMapper());
  }

  @Test
  void listAggregatesRatingAndReviews() {
    UUID companyId = UUID.randomUUID();
    Company company = company(companyId);
    when(companyRepository.findById(companyId)).thenReturn(Optional.of(company));
    when(reviewRepository.findByCompanyIdOrderByCreatedAtDesc(companyId))
        .thenReturn(List.of(review(company, 5), review(company, 4)));
    when(reviewRepository.averageRating(companyId)).thenReturn(4.5);

    CompanyReviewsResponse result = service.listForCompany(companyId);

    assertEquals(companyId, result.companyId());
    assertEquals(4.5, result.averageRating());
    assertEquals(2, result.reviewCount());
    assertEquals(2, result.reviews().size());
  }

  @Test
  void listReturnsZeroRatingWhenThereAreNoReviews() {
    UUID companyId = UUID.randomUUID();
    when(companyRepository.findById(companyId)).thenReturn(Optional.of(company(companyId)));
    when(reviewRepository.findByCompanyIdOrderByCreatedAtDesc(companyId)).thenReturn(List.of());
    when(reviewRepository.averageRating(companyId)).thenReturn(null);

    CompanyReviewsResponse result = service.listForCompany(companyId);

    assertEquals(0.0, result.averageRating());
    assertEquals(0, result.reviewCount());
  }

  @Test
  void listRejectsUnknownCompany() {
    UUID companyId = UUID.randomUUID();
    when(companyRepository.findById(companyId)).thenReturn(Optional.empty());

    assertThrows(ResourceNotFoundException.class, () -> service.listForCompany(companyId));
  }

  @Test
  void createSavesReviewForExistingCompany() {
    UUID companyId = UUID.randomUUID();
    UUID seekerId = UUID.randomUUID();
    Company company = company(companyId);
    when(companyRepository.findById(companyId)).thenReturn(Optional.of(company));
    when(reviewRepository.existsByCompanyIdAndSeekerId(companyId, seekerId)).thenReturn(false);
    when(reviewRepository.save(any(CompanyReview.class)))
        .thenAnswer(invocation -> invocation.getArgument(0));

    CompanyReviewResponse result =
        service.create(companyId, seekerId, new CompanyReviewRequest(5, "Great", "Loved it"));

    assertEquals(companyId, result.companyId());
    assertEquals(seekerId, result.seekerId());
    assertEquals(5, result.rating());
    assertEquals("Great", result.title());
    assertEquals("Loved it", result.body());
    verify(reviewRepository).save(any(CompanyReview.class));
  }

  @Test
  void createRejectsDuplicateReviewFromSameSeeker() {
    UUID companyId = UUID.randomUUID();
    UUID seekerId = UUID.randomUUID();
    when(companyRepository.findById(companyId)).thenReturn(Optional.of(company(companyId)));
    when(reviewRepository.existsByCompanyIdAndSeekerId(companyId, seekerId)).thenReturn(true);

    assertThrows(
        ConflictException.class,
        () ->
            service.create(
                companyId, seekerId, new CompanyReviewRequest(5, "Great", "Loved it")));
    verify(reviewRepository, never()).save(any(CompanyReview.class));
  }

  @Test
  void createRejectsUnknownCompany() {
    UUID companyId = UUID.randomUUID();
    when(companyRepository.findById(companyId)).thenReturn(Optional.empty());

    assertThrows(
        ResourceNotFoundException.class,
        () ->
            service.create(
                companyId,
                UUID.randomUUID(),
                new CompanyReviewRequest(4, "Good", "Nice team")));
    verify(reviewRepository, never()).save(any(CompanyReview.class));
  }

  @Test
  void deleteMineRemovesExistingReview() {
    UUID companyId = UUID.randomUUID();
    UUID seekerId = UUID.randomUUID();
    CompanyReview review = review(company(companyId), 5);
    when(companyRepository.findById(companyId)).thenReturn(Optional.of(company(companyId)));
    when(reviewRepository.findByCompanyIdAndSeekerId(companyId, seekerId)).thenReturn(java.util.Optional.of(review));

    service.deleteMine(companyId, seekerId);

    verify(reviewRepository).delete(review);
  }

  @Test
  void deleteMineRejectsMissingReview() {
    UUID companyId = UUID.randomUUID();
    UUID seekerId = UUID.randomUUID();
    when(companyRepository.findById(companyId)).thenReturn(Optional.of(company(companyId)));
    when(reviewRepository.findByCompanyIdAndSeekerId(companyId, seekerId)).thenReturn(java.util.Optional.empty());

    assertThrows(ResourceNotFoundException.class, () -> service.deleteMine(companyId, seekerId));
  }

  @Test
  void updateMineUpdatesExistingReview() {
    UUID companyId = UUID.randomUUID();
    UUID seekerId = UUID.randomUUID();
    CompanyReview existing = review(company(companyId), 3);
    when(companyRepository.findById(companyId)).thenReturn(Optional.of(company(companyId)));
    when(reviewRepository.findByCompanyIdAndSeekerId(companyId, seekerId)).thenReturn(Optional.of(existing));
    when(reviewRepository.save(any(CompanyReview.class))).thenAnswer(invocation -> invocation.getArgument(0));

    CompanyReviewResponse result = service.updateMine(companyId, seekerId, new CompanyReviewRequest(5, "Updated", "Better now"));

    assertEquals(5, result.rating());
    assertEquals("Updated", result.title());
    assertEquals("Better now", result.body());
  }

  @Test
  void updateMineRejectsMissingReview() {
    UUID companyId = UUID.randomUUID();
    UUID seekerId = UUID.randomUUID();
    when(companyRepository.findById(companyId)).thenReturn(Optional.of(company(companyId)));
    when(reviewRepository.findByCompanyIdAndSeekerId(companyId, seekerId)).thenReturn(Optional.empty());

    assertThrows(ResourceNotFoundException.class,
        () -> service.updateMine(companyId, seekerId, new CompanyReviewRequest(4, "t", "body")));
  }

  private Company company(UUID id) {
    Company company = new Company();
    company.setId(id);
    company.setName("TechNova");
    return company;
  }

  private CompanyReview review(Company company, int rating) {
    CompanyReview review = new CompanyReview();
    review.setCompany(company);
    review.setSeekerId(UUID.randomUUID());
    review.setRating(rating);
    review.setBody("Body");
    return review;
  }
}
