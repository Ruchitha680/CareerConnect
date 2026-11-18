package com.careerconnect.jobs.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.careerconnect.jobs.config.SecurityConfig;
import com.careerconnect.jobs.dto.ApplicationResponse;
import com.careerconnect.jobs.dto.ApplicationStatusRequest;
import com.careerconnect.jobs.entity.ApplicationStatus;
import com.careerconnect.jobs.service.ApplicationService;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(ApplicationController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(SecurityConfig.class)
@TestPropertySource(
    properties =
        "spring.autoconfigure.exclude=org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration")
class ApplicationControllerTest {

  @Autowired private MockMvc mockMvc;

  @MockBean private ApplicationService applicationService;

  @Test
  void applyReturnsCreatedApplication() throws Exception {
    when(applicationService.apply(any())).thenReturn(sampleResponse());

    mockMvc
        .perform(
            post("/api/applications")
                .contentType(MediaType.APPLICATION_JSON)
                .content(validApplicationJson()))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.status").value("APPLIED"));
  }

  @Test
  void applyRejectsMissingSeekerId() throws Exception {
    String body = validApplicationJson().replace("\"seekerId\":", "\"otherId\":");

    mockMvc
        .perform(post("/api/applications").contentType(MediaType.APPLICATION_JSON).content(body))
        .andExpect(status().isBadRequest());

    verify(applicationService, never()).apply(any());
  }

  @Test
  void listForSeekerReturnsApplications() throws Exception {
    UUID seekerId = UUID.randomUUID();
    when(applicationService.listForSeeker(seekerId)).thenReturn(List.of(sampleResponse()));

    mockMvc
        .perform(get("/api/applications/me").param("seekerId", seekerId.toString()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].status").value("APPLIED"));
  }

  @Test
  void updateStatusReturnsNewStatus() throws Exception {
    UUID applicationId = UUID.randomUUID();
    ApplicationResponse response =
        new ApplicationResponse(
            applicationId,
            UUID.randomUUID(),
            "Java Developer",
            UUID.randomUUID(),
            null,
            null,
            ApplicationStatus.SELECTED,
            null,
            null);
    when(applicationService.updateStatus(
            org.mockito.ArgumentMatchers.eq(applicationId),
            any(ApplicationStatusRequest.class)))
        .thenReturn(response);

    mockMvc
        .perform(
            patch("/api/applications/{id}/status", applicationId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"SELECTED\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("SELECTED"));
  }

  private ApplicationResponse sampleResponse() {
    return new ApplicationResponse(
        UUID.randomUUID(),
        UUID.randomUUID(),
        "Java Developer",
        UUID.randomUUID(),
        "https://example.com/resume.pdf",
        "Interested in this role.",
        ApplicationStatus.APPLIED,
        null,
        null);
  }

  private String validApplicationJson() {
    return """
        {
          "jobId": "30000000-0000-4000-8000-000000000001",
          "seekerId": "10000000-0000-4000-8000-000000000001",
          "resumeUrl": "https://example.com/resume.pdf",
          "coverLetter": "Interested in this role."
        }
        """;
  }
}
