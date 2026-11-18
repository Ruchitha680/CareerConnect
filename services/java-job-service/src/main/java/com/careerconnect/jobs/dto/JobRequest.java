package com.careerconnect.jobs.dto;

import com.careerconnect.jobs.entity.EmploymentType;
import com.careerconnect.jobs.entity.ExperienceLevel;
import com.careerconnect.jobs.entity.JobStatus;
import com.careerconnect.jobs.entity.WorkMode;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public record JobRequest(
    @NotNull UUID companyId,
    @NotNull UUID recruiterId,
    @NotBlank String title,
    @NotBlank String description,
    @NotBlank String location,
    @NotNull WorkMode workMode,
    @NotNull EmploymentType employmentType,
    @NotNull ExperienceLevel experienceLevel,
    @NotNull @DecimalMin("0") BigDecimal salaryMin,
    @NotNull @DecimalMin("0") BigDecimal salaryMax,
    @NotNull JobStatus status,
    Instant closesAt,
    Set<@NotBlank String> skills) {

  @AssertTrue(message = "salaryMax must be greater than or equal to salaryMin")
  public boolean isValidSalaryRange() {
    return salaryMin == null || salaryMax == null || salaryMax.compareTo(salaryMin) >= 0;
  }
}
