package com.careerconnect.jobs.controller;

import com.careerconnect.jobs.dto.JobRequest;
import com.careerconnect.jobs.dto.JobResponse;
import com.careerconnect.jobs.dto.JobSearchRequest;
import com.careerconnect.jobs.dto.PagedResponse;
import com.careerconnect.jobs.entity.EmploymentType;
import com.careerconnect.jobs.entity.ExperienceLevel;
import com.careerconnect.jobs.entity.WorkMode;
import com.careerconnect.jobs.service.JobService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

  private final JobService jobService;

  public JobController(JobService jobService) {
    this.jobService = jobService;
  }

  @GetMapping
  public PagedResponse<JobResponse> search(
      @RequestParam(required = false) String query,
      @RequestParam(required = false) String location,
      @RequestParam(required = false) WorkMode workMode,
      @RequestParam(required = false) EmploymentType employmentType,
      @RequestParam(required = false) ExperienceLevel experienceLevel,
      @RequestParam(required = false) BigDecimal minSalary,
      @RequestParam(required = false) BigDecimal maxSalary,
      @RequestParam(required = false) Set<String> skills,
      @RequestParam(required = false) UUID companyId,
      @PageableDefault(size = 20, sort = "postedAt", direction = Sort.Direction.DESC)
          Pageable pageable) {
    return jobService.search(
        new JobSearchRequest(
            query,
            location,
            workMode,
            employmentType,
            experienceLevel,
            minSalary,
            maxSalary,
            skills,
            companyId),
        pageable);
  }

  @GetMapping("/saved")
  public List<JobResponse> saved(@RequestParam @NotNull UUID userId) {
    return jobService.listSavedJobs(userId);
  }

  @GetMapping("/recommended")
  public List<JobResponse> recommended(
      @RequestParam(required = false) List<String> skills,
      @RequestParam(defaultValue = "6") int limit) {
    return jobService.recommend(skills, limit);
  }

  @GetMapping("/{id}")
  public JobResponse get(@PathVariable UUID id) {
    return jobService.get(id);
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public JobResponse create(@Valid @RequestBody JobRequest request) {
    return jobService.create(request);
  }

  @PutMapping("/{id}")
  public JobResponse update(@PathVariable UUID id, @Valid @RequestBody JobRequest request) {
    return jobService.update(id, request);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void delete(@PathVariable UUID id) {
    jobService.delete(id);
  }

  @PostMapping("/{id}/save")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void save(
      @PathVariable UUID id, @RequestParam @NotNull UUID userId) {
    jobService.saveJob(id, userId);
  }

  @DeleteMapping("/{id}/save")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  public void unsave(
      @PathVariable UUID id, @RequestParam @NotNull UUID userId) {
    jobService.unsaveJob(id, userId);
  }
}
