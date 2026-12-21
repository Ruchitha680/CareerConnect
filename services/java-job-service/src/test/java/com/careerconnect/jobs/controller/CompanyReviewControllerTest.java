package com.careerconnect.jobs.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.careerconnect.jobs.dto.CompanyReviewResponse;
import com.careerconnect.jobs.dto.CompanyReviewsResponse;
import com.careerconnect.jobs.service.CompanyReviewService;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.TestingAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(CompanyReviewController.class)
@AutoConfigureMockMvc(addFilters = false)
@TestPropertySource(
    properties =
        "spring.autoconfigure.exclude=org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration")
class CompanyReviewControllerTest {

  @Autowired private MockMvc mockMvc;

  @MockBean private CompanyReviewService reviewService;

  @Test
  void listReturnsReviewsAndAverageRating() throws Exception {
    UUID companyId = UUID.randomUUID();
    UUID reviewId = UUID.randomUUID();
    when(reviewService.listForCompany(companyId))
        .thenReturn(
            new CompanyReviewsResponse(
                companyId,
                4.5,
                1,
                List.of(
                    new CompanyReviewResponse(
                        reviewId,
                        companyId,
                        UUID.randomUUID(),
                        5,
                        "Great",
                        "Loved it",
                        Instant.parse("2026-02-01T09:00:00Z")))));

    mockMvc
        .perform(get("/api/companies/{companyId}/reviews", companyId))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.companyId").value(companyId.toString()))
        .andExpect(jsonPath("$.averageRating").value(4.5))
        .andExpect(jsonPath("$.reviewCount").value(1))
        .andExpect(jsonPath("$.reviews[0].id").value(reviewId.toString()))
        .andExpect(jsonPath("$.reviews[0].rating").value(5));
  }

  @Test
  void createReturnsCreatedReview() throws Exception {
    UUID companyId = UUID.randomUUID();
    UUID seekerId = UUID.randomUUID();
    when(reviewService.create(eq(companyId), eq(seekerId), any()))
        .thenReturn(
            new CompanyReviewResponse(
                UUID.randomUUID(),
                companyId,
                seekerId,
                4,
                "Good",
                "Nice team",
                Instant.parse("2026-02-01T09:00:00Z")));

    SecurityContextHolder.getContext().setAuthentication(new TestingAuthenticationToken(seekerId.toString(), null));
    try {
      mockMvc
          .perform(
              post("/api/companies/{companyId}/reviews", companyId)
                  .contentType(MediaType.APPLICATION_JSON)
                  .content(validReviewJson(4)))
          .andExpect(status().isCreated())
          .andExpect(jsonPath("$.seekerId").value(seekerId.toString()))
          .andExpect(jsonPath("$.rating").value(4));
    } finally {
      SecurityContextHolder.clearContext();
    }
  }

  @Test
  void createRejectsOutOfRangeRating() throws Exception {
    UUID companyId = UUID.randomUUID();
    SecurityContextHolder.getContext().setAuthentication(new TestingAuthenticationToken(UUID.randomUUID().toString(), null));
    try {
      mockMvc
          .perform(
              post("/api/companies/{companyId}/reviews", companyId)
                  .contentType(MediaType.APPLICATION_JSON)
                  .content(validReviewJson(6)))
          .andExpect(status().isBadRequest());
    } finally {
      SecurityContextHolder.clearContext();
    }

    verify(reviewService, never()).create(any(), any(), any());
  }

  @Test
  void createRejectsBlankBody() throws Exception {
    UUID companyId = UUID.randomUUID();
    SecurityContextHolder.getContext().setAuthentication(new TestingAuthenticationToken(UUID.randomUUID().toString(), null));
    try {
      mockMvc
          .perform(
              post("/api/companies/{companyId}/reviews", companyId)
                  .contentType(MediaType.APPLICATION_JSON)
                  .content("{\"rating\":4,\"body\":\"\"}"))
          .andExpect(status().isBadRequest());
    } finally {
      SecurityContextHolder.clearContext();
    }

    verify(reviewService, never()).create(any(), any(), any());
  }

  @Test
  void deleteMineReturnsNoContent() throws Exception {
    UUID companyId = UUID.randomUUID();
    UUID seekerId = UUID.randomUUID();
    SecurityContextHolder.getContext().setAuthentication(new TestingAuthenticationToken(seekerId.toString(), null));
    try {
      mockMvc
          .perform(delete("/api/companies/{companyId}/reviews/me", companyId))
          .andExpect(status().isNoContent());
    } finally {
      SecurityContextHolder.clearContext();
    }

    verify(reviewService).deleteMine(companyId, seekerId);
  }

  @Test
  void updateMineReturnsUpdatedReview() throws Exception {
    UUID companyId = UUID.randomUUID();
    UUID seekerId = UUID.randomUUID();
    when(reviewService.updateMine(eq(companyId), eq(seekerId), any()))
        .thenReturn(new CompanyReviewResponse(UUID.randomUUID(), companyId, seekerId, 5, "Updated", "Better", Instant.parse("2026-02-01T09:00:00Z")));

    SecurityContextHolder.getContext().setAuthentication(new TestingAuthenticationToken(seekerId.toString(), null));
    try {
      mockMvc
          .perform(
              org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put(
                      "/api/companies/{companyId}/reviews/me", companyId)
                  .contentType(MediaType.APPLICATION_JSON)
                  .content("{\"rating\":5,\"title\":\"Updated\",\"body\":\"Better\"}"))
          .andExpect(status().isOk())
          .andExpect(jsonPath("$.rating").value(5))
          .andExpect(jsonPath("$.title").value("Updated"));
    } finally {
      SecurityContextHolder.clearContext();
    }
  }

  private String validReviewJson(int rating) {
    return "{\"rating\":" + rating + ",\"title\":\"Good\",\"body\":\"Nice team\"}";
  }
}
