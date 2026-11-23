package com.careerconnect.jobs.service;

import com.careerconnect.jobs.dto.ApplicationResponse;
import com.careerconnect.jobs.dto.InterviewRequest;
import com.careerconnect.jobs.dto.InterviewResponse;
import com.careerconnect.jobs.dto.JobRequest;
import com.careerconnect.jobs.dto.JobResponse;
import com.careerconnect.jobs.dto.JobStatusRequest;
import com.careerconnect.jobs.dto.RecruiterWorkspaceResponse;
import com.careerconnect.jobs.dto.ResumeAccessResponse;
import com.careerconnect.jobs.entity.Application;
import com.careerconnect.jobs.entity.ApplicationStatus;
import com.careerconnect.jobs.entity.Interview;
import com.careerconnect.jobs.entity.InterviewStatus;
import com.careerconnect.jobs.entity.Job;
import com.careerconnect.jobs.entity.JobStatus;
import com.careerconnect.jobs.entity.Recruiter;
import com.careerconnect.jobs.exception.BadRequestException;
import com.careerconnect.jobs.exception.ForbiddenException;
import com.careerconnect.jobs.exception.ResourceNotFoundException;
import com.careerconnect.jobs.mapper.DomainMapper;
import com.careerconnect.jobs.repository.ApplicationRepository;
import com.careerconnect.jobs.repository.InterviewRepository;
import com.careerconnect.jobs.repository.JobRepository;
import com.careerconnect.jobs.repository.RecruiterRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class RecruiterWorkspaceServiceImpl implements RecruiterWorkspaceService {

  private final JobRepository jobRepository;
  private final ApplicationRepository applicationRepository;
  private final InterviewRepository interviewRepository;
  private final RecruiterRepository recruiterRepository;
  private final JobService jobService;
  private final InterviewService interviewService;
  private final DomainMapper mapper;

  public RecruiterWorkspaceServiceImpl(
      JobRepository jobRepository,
      ApplicationRepository applicationRepository,
      InterviewRepository interviewRepository,
      RecruiterRepository recruiterRepository,
      JobService jobService,
      InterviewService interviewService,
      DomainMapper mapper) {
    this.jobRepository = jobRepository;
    this.applicationRepository = applicationRepository;
    this.interviewRepository = interviewRepository;
    this.recruiterRepository = recruiterRepository;
    this.jobService = jobService;
    this.interviewService = interviewService;
    this.mapper = mapper;
  }

  @Override
  @Transactional(readOnly = true)
  public RecruiterWorkspaceResponse workspace(UUID recruiterId, UUID userId, boolean admin) {
    requireRecruiterAccess(recruiterId, userId, admin);
    List<ApplicationResponse> recent =
        applicationRepository.findByJobRecruiterIdOrderByAppliedAtDesc(recruiterId).stream()
            .limit(5)
            .map(mapper::toApplicationResponse)
            .toList();
    return new RecruiterWorkspaceResponse(
        recruiterId,
        jobRepository.countByRecruiterId(recruiterId),
        jobRepository.countByRecruiterIdAndStatus(recruiterId, JobStatus.PUBLISHED),
        applicationRepository.countByJobRecruiterId(recruiterId),
        interviewRepository.countByApplicationJobRecruiterId(recruiterId),
        recent);
  }

  @Override
  @Transactional(readOnly = true)
  public List<JobResponse> postings(UUID recruiterId, UUID userId, boolean admin, JobStatus status) {
    requireRecruiterAccess(recruiterId, userId, admin);
    return jobRepository.findByRecruiterIdOrderByPostedAtDesc(recruiterId).stream()
        .filter(job -> status == null || job.getStatus() == status)
        .map(mapper::toJobResponse)
        .toList();
  }

  @Override
  public JobResponse createPosting(JobRequest request, UUID userId, boolean admin) {
    requireRecruiterAccess(request.recruiterId(), userId, admin);
    return jobService.create(request);
  }

  @Override
  public JobResponse setPostingStatus(
      UUID id, JobStatusRequest request, UUID userId, boolean admin) {
    Job job = findOwnedJob(id, userId, admin);
    job.setStatus(request.status());
    return mapper.toJobResponse(jobRepository.save(job));
  }

  @Override
  @Transactional(readOnly = true)
  public List<ApplicationResponse> applicants(
      UUID recruiterId, UUID userId, boolean admin, UUID jobId, ApplicationStatus status) {
    requireRecruiterAccess(recruiterId, userId, admin);
    if (jobId != null) {
      requireOwnedJobForRecruiter(jobId, recruiterId, userId, admin);
    }
    List<Application> applications =
        status == null
            ? applicationRepository.findByJobRecruiterIdOrderByAppliedAtDesc(recruiterId)
            : applicationRepository.findByJobRecruiterIdAndStatusOrderByAppliedAtDesc(
                recruiterId, status);
    return applications.stream()
        .filter(application -> jobId == null || application.getJob().getId().equals(jobId))
        .map(mapper::toApplicationResponse)
        .toList();
  }

  @Override
  public ApplicationResponse updateApplicantStatus(
      UUID id, ApplicationStatus status, UUID userId, boolean admin) {
    Application application = findOwnedApplication(id, userId, admin);
    application.setStatus(status);
    return mapper.toApplicationResponse(applicationRepository.save(application));
  }

  @Override
  @Transactional(readOnly = true)
  public ResumeAccessResponse resumeAccess(UUID id, UUID userId, boolean admin) {
    Application application = findOwnedApplication(id, userId, admin);
    if (application.getResumeUrl() == null || application.getResumeUrl().isBlank()) {
      throw new BadRequestException("This application does not include a resume");
    }
    return new ResumeAccessResponse(id, application.getResumeUrl(), "resume-" + id + ".pdf", 300);
  }

  @Override
  @Transactional(readOnly = true)
  public List<InterviewResponse> interviews(UUID recruiterId, UUID userId, boolean admin) {
    requireRecruiterAccess(recruiterId, userId, admin);
    return interviewRepository.findByApplicationJobRecruiterIdOrderByScheduledAtAsc(recruiterId)
        .stream()
        .map(mapper::toInterviewResponse)
        .toList();
  }

  @Override
  public InterviewResponse scheduleInterview(InterviewRequest request, UUID userId, boolean admin) {
    findOwnedApplication(request.applicationId(), userId, admin);
    return interviewService.schedule(request);
  }

  @Override
  public InterviewResponse updateInterviewStatus(
      UUID id, InterviewStatus status, UUID userId, boolean admin) {
    Interview interview = findOwnedInterview(id, userId, admin);
    interview.setStatus(status);
    return mapper.toInterviewResponse(interviewRepository.save(interview));
  }

  private void requireRecruiterAccess(UUID recruiterId, UUID userId, boolean admin) {
    Recruiter recruiter =
        recruiterRepository
            .findById(recruiterId)
            .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found: " + recruiterId));
    if (!admin && !recruiter.getUserId().equals(userId)) {
      throw new ForbiddenException("You can only manage your own recruiting records");
    }
  }

  private Job findOwnedJob(UUID id, UUID userId, boolean admin) {
    Job job =
        jobRepository
            .findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Job not found: " + id));
    requireRecruiterAccess(job.getRecruiter().getId(), userId, admin);
    return job;
  }

  private void requireOwnedJobForRecruiter(
      UUID jobId, UUID recruiterId, UUID userId, boolean admin) {
    Job job =
        jobRepository
            .findById(jobId)
            .orElseThrow(() -> new ResourceNotFoundException("Job not found: " + jobId));
    if (!job.getRecruiter().getId().equals(recruiterId)) {
      throw new ForbiddenException("This job does not belong to the selected recruiter");
    }
    requireRecruiterAccess(recruiterId, userId, admin);
  }

  private Application findOwnedApplication(UUID id, UUID userId, boolean admin) {
    Application application =
        applicationRepository
            .findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Application not found: " + id));
    requireRecruiterAccess(application.getJob().getRecruiter().getId(), userId, admin);
    return application;
  }

  private Interview findOwnedInterview(UUID id, UUID userId, boolean admin) {
    Interview interview =
        interviewRepository
            .findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Interview not found: " + id));
    requireRecruiterAccess(
        interview.getApplication().getJob().getRecruiter().getId(), userId, admin);
    return interview;
  }
}
