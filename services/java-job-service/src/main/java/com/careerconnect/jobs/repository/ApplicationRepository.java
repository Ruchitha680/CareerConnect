package com.careerconnect.jobs.repository;

import com.careerconnect.jobs.entity.Application;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApplicationRepository extends JpaRepository<Application, UUID> {

  Optional<Application> findByJobIdAndSeekerId(UUID jobId, UUID seekerId);

  List<Application> findBySeekerIdOrderByAppliedAtDesc(UUID seekerId);
}
