package com.careerconnect.jobs.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.careerconnect.jobs.dto.ApplicationNoteRequest;
import com.careerconnect.jobs.dto.ApplicationNoteResponse;
import com.careerconnect.jobs.dto.ApplicationRequest;
import com.careerconnect.jobs.dto.ApplicationResponse;
import com.careerconnect.jobs.dto.ApplicationStatusRequest;
import com.careerconnect.jobs.entity.Application;
import com.careerconnect.jobs.entity.ApplicationNote;
import com.careerconnect.jobs.entity.ApplicationStatus;
import com.careerconnect.jobs.entity.AuthorRole;
import com.careerconnect.jobs.entity.Job;
import com.careerconnect.jobs.entity.JobStatus;
import com.careerconnect.jobs.exception.BadRequestException;
import com.careerconnect.jobs.exception.ConflictException;
import com.careerconnect.jobs.mapper.DomainMapper;
import com.careerconnect.jobs.repository.ApplicationNoteRepository;
import com.careerconnect.jobs.repository.ApplicationRepository;
import com.careerconnect.jobs.repository.JobRepository;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ApplicationServiceTest {

  @Mock private ApplicationRepository applicationRepository;
  @Mock private ApplicationNoteRepository noteRepository;
  @Mock private JobRepository jobRepository;

  private ApplicationService service;

  @BeforeEach
  void setUp() {
    service =
        new ApplicationServiceImpl(
            applicationRepository, noteRepository, jobRepository, new DomainMapper());
  }

  @Test
  void applyCreatesApplication() {
    UUID jobId = UUID.randomUUID();
    UUID seekerId = UUID.randomUUID();
    when(jobRepository.findById(jobId)).thenReturn(Optional.of(sampleJob(jobId, JobStatus.PUBLISHED)));
    when(applicationRepository.findByJobIdAndSeekerId(jobId, seekerId)).thenReturn(Optional.empty());
    when(applicationRepository.save(any(Application.class)))
        .thenAnswer(
            invocation -> {
              Application application = invocation.getArgument(0);
              application.setId(UUID.randomUUID());
              return application;
            });

    ApplicationResponse result = service.apply(applicationRequest(jobId, seekerId));

    assertEquals(jobId, result.jobId());
    assertEquals(seekerId, result.seekerId());
    assertEquals(ApplicationStatus.APPLIED, result.status());
  }

  @Test
  void applyRejectsDuplicateApplication() {
    UUID jobId = UUID.randomUUID();
    UUID seekerId = UUID.randomUUID();
    when(jobRepository.findById(jobId)).thenReturn(Optional.of(sampleJob(jobId, JobStatus.PUBLISHED)));
    when(applicationRepository.findByJobIdAndSeekerId(jobId, seekerId))
        .thenReturn(Optional.of(sampleApplication(jobId, seekerId)));

    assertThrows(
        ConflictException.class, () -> service.apply(applicationRequest(jobId, seekerId)));
    verify(applicationRepository, never()).save(any(Application.class));
  }

  @Test
  void applyRejectsClosedJob() {
    UUID jobId = UUID.randomUUID();
    UUID seekerId = UUID.randomUUID();
    when(jobRepository.findById(jobId)).thenReturn(Optional.of(sampleJob(jobId, JobStatus.CLOSED)));

    assertThrows(
        BadRequestException.class, () -> service.apply(applicationRequest(jobId, seekerId)));
    verify(applicationRepository, never()).save(any(Application.class));
  }

  @Test
  void updateStatusChangesApplicationStatus() {
    UUID applicationId = UUID.randomUUID();
    Application application = sampleApplication(UUID.randomUUID(), UUID.randomUUID());
    when(applicationRepository.findById(applicationId)).thenReturn(Optional.of(application));
    when(applicationRepository.save(any(Application.class)))
        .thenAnswer(invocation -> invocation.getArgument(0));

    ApplicationResponse result =
        service.updateStatus(applicationId, new ApplicationStatusRequest(ApplicationStatus.SELECTED));

    assertEquals(ApplicationStatus.SELECTED, result.status());
  }

  @Test
  void addNoteSavesRecruiterNote() {
    UUID applicationId = UUID.randomUUID();
    when(applicationRepository.findById(applicationId))
        .thenReturn(Optional.of(sampleApplication(UUID.randomUUID(), UUID.randomUUID())));
    when(noteRepository.save(any(ApplicationNote.class)))
        .thenAnswer(
            invocation -> {
              ApplicationNote note = invocation.getArgument(0);
              note.setId(UUID.randomUUID());
              return note;
            });

    ApplicationNoteResponse result =
        service.addNote(
            applicationId,
            new ApplicationNoteRequest(UUID.randomUUID(), AuthorRole.RECRUITER, "Looks good."));

    assertEquals(applicationId, result.applicationId());
    assertEquals(AuthorRole.RECRUITER, result.authorRole());
    assertEquals("Looks good.", result.note());
  }

  private ApplicationRequest applicationRequest(UUID jobId, UUID seekerId) {
    return new ApplicationRequest(jobId, seekerId, "https://example.com/resume.pdf", "I am interested.");
  }

  private Job sampleJob(UUID id, JobStatus status) {
    Job job = new Job();
    job.setId(id);
    job.setTitle("Java Developer");
    job.setStatus(status);
    return job;
  }

  private Application sampleApplication(UUID jobId, UUID seekerId) {
    Application application = new Application();
    application.setId(UUID.randomUUID());
    application.setJob(sampleJob(jobId, JobStatus.PUBLISHED));
    application.setSeekerId(seekerId);
    application.setStatus(ApplicationStatus.APPLIED);
    return application;
  }
}
