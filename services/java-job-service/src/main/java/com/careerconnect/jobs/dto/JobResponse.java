package com.careerconnect.jobs.dto;

import com.careerconnect.jobs.entity.EmploymentType;
import com.careerconnect.jobs.entity.ExperienceLevel;
import com.careerconnect.jobs.entity.JobStatus;
import com.careerconnect.jobs.entity.WorkMode;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Set;
import java.util.UUID;

public record JobResponse(
    UUID id,
    UUID companyId,
    String companyName,
    UUID recruiterId,
    String recruiterName,
    String title,
    String description,
    String location,
    WorkMode workMode,
    EmploymentType employmentType,
    ExperienceLevel experienceLevel,
    BigDecimal salaryMin,
    BigDecimal salaryMax,
    JobStatus status,
    Instant postedAt,
    Instant closesAt,
    Set<String> skills) {}
