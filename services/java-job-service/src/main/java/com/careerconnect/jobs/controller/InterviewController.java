package com.careerconnect.jobs.controller;

import com.careerconnect.jobs.dto.InterviewRequest;
import com.careerconnect.jobs.dto.InterviewResponse;
import com.careerconnect.jobs.dto.InterviewStatusRequest;
import com.careerconnect.jobs.service.InterviewService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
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
@RequestMapping("/api/interviews")
public class InterviewController {

  private final InterviewService interviewService;

  public InterviewController(InterviewService interviewService) {
    this.interviewService = interviewService;
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public InterviewResponse schedule(@Valid @RequestBody InterviewRequest request) {
    return interviewService.schedule(request);
  }

  @GetMapping("/me")
  public List<InterviewResponse> listForSeeker(@RequestParam @NotNull UUID seekerId) {
    return interviewService.listForSeeker(seekerId);
  }

  @PatchMapping("/{id}/status")
  public InterviewResponse updateStatus(
      @PathVariable UUID id, @Valid @RequestBody InterviewStatusRequest request) {
    return interviewService.updateStatus(id, request);
  }
}
