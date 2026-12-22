package com.careerconnect.jobs.controller;

import com.careerconnect.jobs.dto.CompanyReviewRequest;
import com.careerconnect.jobs.dto.CompanyReviewResponse;
import com.careerconnect.jobs.dto.CompanyReviewsResponse;
import com.careerconnect.jobs.exception.BadRequestException;
import com.careerconnect.jobs.service.CompanyReviewService;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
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
    return reviewService.create(companyId, authenticatedUserId(), request);
  }

  @PutMapping("/me")
  public CompanyReviewResponse updateMine(
      @PathVariable UUID companyId, @Valid @RequestBody CompanyReviewRequest request) {
    return reviewService.updateMine(companyId, authenticatedUserId(), request);
  }

  @DeleteMapping("/me")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void deleteMine(@PathVariable UUID companyId) {
    reviewService.deleteMine(companyId, authenticatedUserId());
  }

  private UUID authenticatedUserId() {
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    String subject = null;
    if (auth instanceof JwtAuthenticationToken jwtAuth) {
      Jwt jwt = jwtAuth.getToken();
      subject = jwt.getSubject();
    } else if (auth != null && auth.getPrincipal() instanceof Jwt jwt) {
      subject = jwt.getSubject();
    } else if (auth != null && auth.getName() != null) {
      subject = auth.getName();
    }
    try {
      return UUID.fromString(subject);
    } catch (Exception e) {
      throw new BadRequestException("Invalid authenticated user");
    }
  }
}
