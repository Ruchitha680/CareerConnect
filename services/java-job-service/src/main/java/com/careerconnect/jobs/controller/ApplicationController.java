package com.careerconnect.jobs.controller;

import com.careerconnect.jobs.dto.ApplicationNoteRequest;
import com.careerconnect.jobs.dto.ApplicationNoteResponse;
import com.careerconnect.jobs.dto.ApplicationRequest;
import com.careerconnect.jobs.dto.ApplicationResponse;
import com.careerconnect.jobs.dto.ApplicationStatusRequest;
import com.careerconnect.jobs.service.ApplicationService;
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
@RequestMapping("/api/applications")
public class ApplicationController {

  private final ApplicationService applicationService;

  public ApplicationController(ApplicationService applicationService) {
    this.applicationService = applicationService;
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public ApplicationResponse apply(@Valid @RequestBody ApplicationRequest request) {
    return applicationService.apply(request);
  }

  @GetMapping("/me")
  public List<ApplicationResponse> listForSeeker(@RequestParam @NotNull UUID seekerId) {
    return applicationService.listForSeeker(seekerId);
  }

  @PatchMapping("/{id}/status")
  public ApplicationResponse updateStatus(
      @PathVariable UUID id, @Valid @RequestBody ApplicationStatusRequest request) {
    return applicationService.updateStatus(id, request);
  }

  @PostMapping("/{id}/notes")
  @ResponseStatus(HttpStatus.CREATED)
  public ApplicationNoteResponse addNote(
      @PathVariable UUID id, @Valid @RequestBody ApplicationNoteRequest request) {
    return applicationService.addNote(id, request);
  }

  @GetMapping("/{id}/notes")
  public List<ApplicationNoteResponse> listNotes(@PathVariable UUID id) {
    return applicationService.listNotes(id);
  }
}
