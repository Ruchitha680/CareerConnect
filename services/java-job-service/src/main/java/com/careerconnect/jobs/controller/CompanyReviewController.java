package com.careerconnect.jobs.controller;

import com.careerconnect.jobs.dto.CompanyReviewRequest;
import com.careerconnect.jobs.dto.CompanyReviewResponse;
import com.careerconnect.jobs.dto.CompanyReviewsResponse;
import com.careerconnect.jobs.service.CompanyReviewService;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/companies/{companyId}/reviews")
public class CompanyReviewController {

  private final CompanyReviewService reviewService;

  public CompanyReviewController(CompanyReviewService reviewService) {
    this.reviewService = reviewService;
  }

  @GetMapping
  public CompanyReviewsResponse list(@PathVariable UUID companyId) {
    return reviewService.listForCompany(companyId);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public CompanyReviewResponse create(
      @PathVariable UUID companyId, @Valid @RequestBody CompanyReviewRequest request) {
    return reviewService.create(companyId, request);
  }
}
