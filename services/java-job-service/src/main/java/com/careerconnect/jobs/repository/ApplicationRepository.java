package com.careerconnect.jobs.repository;

import com.careerconnect.jobs.entity.Application;
import com.careerconnect.jobs.entity.ApplicationStatus;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApplicationRepository extends JpaRepository<Application, UUID> {

  Optional<Application> findByJobIdAndSeekerId(UUID jobId, UUID seekerId);

  List<Application> findBySeekerIdOrderByAppliedAtDesc(UUID seekerId);

  List<Application> findByJobRecruiterIdOrderByAppliedAtDesc(UUID recruiterId);

  List<Application> findByJobRecruiterIdAndStatusOrderByAppliedAtDesc(
      UUID recruiterId, ApplicationStatus status);

  long countByJobRecruiterId(UUID recruiterId);

  long countByStatus(ApplicationStatus status);
}
