package com.careerconnect.jobs.repository;

import com.careerconnect.jobs.entity.Recruiter;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RecruiterRepository extends JpaRepository<Recruiter, UUID> {

  Optional<Recruiter> findByUserId(UUID userId);

  List<Recruiter> findByCompanyId(UUID companyId);
}
