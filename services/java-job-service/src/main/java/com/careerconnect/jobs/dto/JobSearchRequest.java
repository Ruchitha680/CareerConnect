package com.careerconnect.jobs.dto;

import com.careerconnect.jobs.entity.EmploymentType;
import com.careerconnect.jobs.entity.ExperienceLevel;
import com.careerconnect.jobs.entity.WorkMode;
import java.math.BigDecimal;
import java.util.Set;
import java.util.UUID;

public record JobSearchRequest(
    String query,
    String location,
    WorkMode workMode,
    EmploymentType employmentType,
    ExperienceLevel experienceLevel,
    BigDecimal minSalary,
    BigDecimal maxSalary,
    Set<String> skills,
    UUID companyId) {}
