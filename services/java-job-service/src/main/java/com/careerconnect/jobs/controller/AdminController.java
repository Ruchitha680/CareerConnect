package com.careerconnect.jobs.controller;

import com.careerconnect.jobs.dto.AdminAnalyticsResponse;
import com.careerconnect.jobs.dto.JobResponse;
import com.careerconnect.jobs.dto.JobStatusRequest;
import com.careerconnect.jobs.entity.JobStatus;
import com.careerconnect.jobs.service.AdminWorkspaceService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

  private final AdminWorkspaceService service;

  public AdminController(AdminWorkspaceService service) {
    this.service = service;
  }

  @GetMapping("/analytics")
  public AdminAnalyticsResponse analytics() {
    return service.analytics();
  }

  @GetMapping("/jobs")
  public List<JobResponse> jobs(@RequestParam(required = false) JobStatus status) {
    return service.reportedJobs(status);
  }

  @PatchMapping("/jobs/{id}/status")
  public JobResponse moderateJob(
      @PathVariable UUID id, @Valid @RequestBody JobStatusRequest request) {
    return service.moderateJob(id, request.status());
  }
}
