package com.careerconnect.jobs.repository;

import com.careerconnect.jobs.entity.Interview;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InterviewRepository extends JpaRepository<Interview, UUID> {

  List<Interview> findByApplication_SeekerIdOrderByScheduledAtAsc(UUID seekerId);

  List<Interview> findByApplicationJobRecruiterIdOrderByScheduledAtAsc(UUID recruiterId);

  long countByApplicationJobRecruiterId(UUID recruiterId);
}
