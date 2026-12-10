package com.careerconnect.jobs.repository;

import com.careerconnect.jobs.dto.JobSearchRequest;
import com.careerconnect.jobs.entity.Job;
import com.careerconnect.jobs.entity.JobStatus;
import jakarta.persistence.criteria.Predicate;
import java.util.ArrayList;
import java.util.List;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

public final class JobSpecifications {

  private JobSpecifications() {}

  public static Specification<Job> from(JobSearchRequest request) {
    return (root, query, builder) -> {
      List<Predicate> predicates = new ArrayList<>();
      predicates.add(builder.equal(root.get("status"), JobStatus.PUBLISHED));

      if (StringUtils.hasText(request.query())) {
        String like = "%" + request.query().toLowerCase() + "%";
        predicates.add(
            builder.or(
                builder.like(builder.lower(root.get("title")), like),
                builder.like(builder.lower(root.get("description")), like)));
      }

      if (StringUtils.hasText(request.location())) {
        String like = "%" + request.location().toLowerCase() + "%";
        predicates.add(builder.like(builder.lower(root.get("location")), like));
      }

      if (request.workMode() != null) {
        predicates.add(builder.equal(root.get("workMode"), request.workMode()));
      }
      if (request.employmentType() != null) {
        predicates.add(builder.equal(root.get("employmentType"), request.employmentType()));
      }
      if (request.experienceLevel() != null) {
        predicates.add(builder.equal(root.get("experienceLevel"), request.experienceLevel()));
      }
      if (request.minSalary() != null) {
        predicates.add(
            builder.greaterThanOrEqualTo(root.get("salaryMax"), request.minSalary()));
      }
      if (request.maxSalary() != null) {
        predicates.add(builder.lessThanOrEqualTo(root.get("salaryMin"), request.maxSalary()));
      }
      if (request.companyId() != null) {
        predicates.add(builder.equal(root.get("company").get("id"), request.companyId()));
      }
      if (request.skills() != null && !request.skills().isEmpty()) {
        for (String skill : request.skills()) {
          if (StringUtils.hasText(skill)) {
            predicates.add(builder.isMember(skill.trim(), root.get("skills")));
          }
        }
      }

      return builder.and(predicates.toArray(Predicate[]::new));
    };
  }
}
