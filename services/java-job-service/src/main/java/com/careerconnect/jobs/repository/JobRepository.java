package com.careerconnect.jobs.repository;

import com.careerconnect.jobs.entity.Job;
import com.careerconnect.jobs.entity.JobStatus;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface JobRepository extends JpaRepository<Job, UUID>, JpaSpecificationExecutor<Job> {

  List<Job> findByRecruiterIdOrderByPostedAtDesc(UUID recruiterId);

  List<Job> findByStatusOrderByPostedAtDesc(JobStatus status);

  long countByRecruiterId(UUID recruiterId);

  long countByRecruiterIdAndStatus(UUID recruiterId, JobStatus status);

  long countByStatus(JobStatus status);
}
