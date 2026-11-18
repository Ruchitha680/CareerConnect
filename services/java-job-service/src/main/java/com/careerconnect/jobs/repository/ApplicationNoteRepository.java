package com.careerconnect.jobs.repository;

import com.careerconnect.jobs.entity.ApplicationNote;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ApplicationNoteRepository extends JpaRepository<ApplicationNote, UUID> {

  List<ApplicationNote> findByApplicationIdOrderByCreatedAtAsc(UUID applicationId);
}
