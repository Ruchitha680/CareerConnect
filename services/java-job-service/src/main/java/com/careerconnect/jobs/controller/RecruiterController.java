package com.careerconnect.jobs.controller;

import com.careerconnect.jobs.dto.RecruiterRequest;
import com.careerconnect.jobs.dto.RecruiterResponse;
import com.careerconnect.jobs.service.RecruiterService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/recruiters")
public class RecruiterController {

  private final RecruiterService recruiterService;

  public RecruiterController(RecruiterService recruiterService) {
    this.recruiterService = recruiterService;
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public RecruiterResponse create(@Valid @RequestBody RecruiterRequest request) {
    return recruiterService.create(request);
  }

  @GetMapping
  public List<RecruiterResponse> list(@RequestParam(required = false) UUID companyId) {
    return recruiterService.list(companyId);
  }

  @GetMapping("/{id}")
  public RecruiterResponse get(@PathVariable UUID id) {
    return recruiterService.get(id);
  }
}
