package com.careerconnect.jobs.controller;

import com.careerconnect.jobs.dto.ApplicationResponse;
import com.careerconnect.jobs.dto.ApplicationStatusRequest;
import com.careerconnect.jobs.dto.InterviewRequest;
import com.careerconnect.jobs.dto.InterviewResponse;
import com.careerconnect.jobs.dto.InterviewStatusRequest;
import com.careerconnect.jobs.dto.JobRequest;
import com.careerconnect.jobs.dto.JobResponse;
import com.careerconnect.jobs.dto.JobStatusRequest;
import com.careerconnect.jobs.dto.RecruiterWorkspaceResponse;
import com.careerconnect.jobs.dto.ResumeAccessResponse;
import com.careerconnect.jobs.entity.ApplicationStatus;
import com.careerconnect.jobs.entity.JobStatus;
import com.careerconnect.jobs.service.RecruiterWorkspaceService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/recruiter")
public class RecruiterWorkspaceController {

  private final RecruiterWorkspaceService service;

  public RecruiterWorkspaceController(RecruiterWorkspaceService service) {
    this.service = service;
  }

  @GetMapping("/workspace")
  public RecruiterWorkspaceResponse workspace(
      @AuthenticationPrincipal Jwt jwt, @RequestParam UUID recruiterId) {
    return service.workspace(recruiterId, userId(jwt), admin(jwt));
  }

  @GetMapping("/postings")
  public List<JobResponse> postings(
      @AuthenticationPrincipal Jwt jwt,
      @RequestParam UUID recruiterId,
      @RequestParam(required = false) JobStatus status) {
    return service.postings(recruiterId, userId(jwt), admin(jwt), status);
  }

  @PostMapping("/postings")
  @ResponseStatus(HttpStatus.CREATED)
  public JobResponse createPosting(
      @AuthenticationPrincipal Jwt jwt, @Valid @RequestBody JobRequest request) {
    return service.createPosting(request, userId(jwt), admin(jwt));
  }

  @PatchMapping("/postings/{id}/status")
  public JobResponse setPostingStatus(
      @AuthenticationPrincipal Jwt jwt,
      @PathVariable UUID id,
      @Valid @RequestBody JobStatusRequest request) {
    return service.setPostingStatus(id, request, userId(jwt), admin(jwt));
  }

  @GetMapping("/applications")
  public List<ApplicationResponse> applicants(
      @AuthenticationPrincipal Jwt jwt,
      @RequestParam UUID recruiterId,
      @RequestParam(required = false) UUID jobId,
      @RequestParam(required = false) ApplicationStatus status) {
    return service.applicants(recruiterId, userId(jwt), admin(jwt), jobId, status);
  }

  @PatchMapping("/applications/{id}/status")
  public ApplicationResponse updateApplicantStatus(
      @AuthenticationPrincipal Jwt jwt,
      @PathVariable UUID id,
      @Valid @RequestBody ApplicationStatusRequest request) {
    return service.updateApplicantStatus(id, request.status(), userId(jwt), admin(jwt));
  }

  @GetMapping("/applications/{id}/resume")
  public ResumeAccessResponse resumeAccess(
      @AuthenticationPrincipal Jwt jwt, @PathVariable UUID id) {
    return service.resumeAccess(id, userId(jwt), admin(jwt));
  }

  @GetMapping("/interviews")
  public List<InterviewResponse> interviews(
      @AuthenticationPrincipal Jwt jwt, @RequestParam UUID recruiterId) {
    return service.interviews(recruiterId, userId(jwt), admin(jwt));
  }

  @PostMapping("/interviews")
  @ResponseStatus(HttpStatus.CREATED)
  public InterviewResponse scheduleInterview(
      @AuthenticationPrincipal Jwt jwt, @Valid @RequestBody InterviewRequest request) {
    return service.scheduleInterview(request, userId(jwt), admin(jwt));
  }

  @PatchMapping("/interviews/{id}/status")
  public InterviewResponse updateInterviewStatus(
      @AuthenticationPrincipal Jwt jwt,
      @PathVariable UUID id,
      @Valid @RequestBody InterviewStatusRequest request) {
    return service.updateInterviewStatus(id, request.status(), userId(jwt), admin(jwt));
  }

  private UUID userId(Jwt jwt) {
    if (jwt == null || jwt.getSubject() == null) {
      throw new IllegalArgumentException("A valid access token is required");
    }
    return UUID.fromString(jwt.getSubject());
  }

  private boolean admin(Jwt jwt) {
    return jwt != null
        && jwt.getClaimAsStringList("roles") != null
        && jwt.getClaimAsStringList("roles").contains("ADMIN");
  }
}
