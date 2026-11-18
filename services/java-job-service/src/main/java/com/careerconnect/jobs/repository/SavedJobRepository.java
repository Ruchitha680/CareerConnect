package com.careerconnect.jobs.repository;

import com.careerconnect.jobs.entity.SavedJob;
import com.careerconnect.jobs.entity.SavedJobId;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SavedJobRepository extends JpaRepository<SavedJob, SavedJobId> {

  @Query("select s from SavedJob s where s.id.userId = :userId")
  List<SavedJob> findByUserId(@Param("userId") UUID userId);
}
