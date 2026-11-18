package com.careerconnect.jobs.service;

import com.careerconnect.jobs.dto.ApplicationNoteRequest;
import com.careerconnect.jobs.dto.ApplicationNoteResponse;
import com.careerconnect.jobs.dto.ApplicationRequest;
import com.careerconnect.jobs.dto.ApplicationResponse;
import com.careerconnect.jobs.dto.ApplicationStatusRequest;
import com.careerconnect.jobs.entity.Application;
import com.careerconnect.jobs.entity.Job;
import com.careerconnect.jobs.entity.JobStatus;
import com.careerconnect.jobs.exception.BadRequestException;
import com.careerconnect.jobs.exception.ConflictException;
import com.careerconnect.jobs.exception.ResourceNotFoundException;
import com.careerconnect.jobs.mapper.DomainMapper;
import com.careerconnect.jobs.repository.ApplicationNoteRepository;
import com.careerconnect.jobs.repository.ApplicationRepository;
import com.careerconnect.jobs.repository.JobRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ApplicationServiceImpl implements ApplicationService {

  private final ApplicationRepository applicationRepository;
  private final ApplicationNoteRepository noteRepository;
  private final JobRepository jobRepository;
  private final DomainMapper mapper;

  public ApplicationServiceImpl(
      ApplicationRepository applicationRepository,
      ApplicationNoteRepository noteRepository,
      JobRepository jobRepository,
      DomainMapper mapper) {
    this.applicationRepository = applicationRepository;
    this.noteRepository = noteRepository;
    this.jobRepository = jobRepository;
    this.mapper = mapper;
  }

  @Override
  public ApplicationResponse apply(ApplicationRequest request) {
    Job job =
        jobRepository
            .findById(request.jobId())
            .orElseThrow(() -> new ResourceNotFoundException("Job not found: " + request.jobId()));
    if (job.getStatus() != JobStatus.PUBLISHED) {
      throw new BadRequestException("Job is not open for applications");
    }
    if (applicationRepository.findByJobIdAndSeekerId(request.jobId(), request.seekerId()).isPresent()) {
      throw new ConflictException("You have already applied for this job");
    }
    return mapper.toApplicationResponse(
        applicationRepository.save(mapper.toApplication(request, job)));
  }

  @Override
  @Transactional(readOnly = true)
  public List<ApplicationResponse> listForSeeker(UUID seekerId) {
    return applicationRepository.findBySeekerIdOrderByAppliedAtDesc(seekerId).stream()
        .map(mapper::toApplicationResponse)
        .toList();
  }

  @Override
  public ApplicationResponse updateStatus(UUID id, ApplicationStatusRequest request) {
    Application application = findApplication(id);
    application.setStatus(request.status());
    return mapper.toApplicationResponse(applicationRepository.save(application));
  }

  @Override
  public ApplicationNoteResponse addNote(UUID applicationId, ApplicationNoteRequest request) {
    findApplication(applicationId);
    return mapper.toApplicationNoteResponse(
        noteRepository.save(mapper.toApplicationNote(request, applicationId)));
  }

  @Override
  @Transactional(readOnly = true)
  public List<ApplicationNoteResponse> listNotes(UUID applicationId) {
    findApplication(applicationId);
    return noteRepository.findByApplicationIdOrderByCreatedAtAsc(applicationId).stream()
        .map(mapper::toApplicationNoteResponse)
        .toList();
  }

  private Application findApplication(UUID id) {
    return applicationRepository
        .findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Application not found: " + id));
  }
}
