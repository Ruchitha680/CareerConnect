package com.careerconnect.jobs.service;

import com.careerconnect.jobs.dto.AdminAnalyticsResponse;
import com.careerconnect.jobs.dto.JobResponse;
import com.careerconnect.jobs.entity.ApplicationStatus;
import com.careerconnect.jobs.entity.Job;
import com.careerconnect.jobs.entity.JobStatus;
import com.careerconnect.jobs.exception.BadRequestException;
import com.careerconnect.jobs.exception.ResourceNotFoundException;
import com.careerconnect.jobs.mapper.DomainMapper;
import com.careerconnect.jobs.repository.ApplicationRepository;
import com.careerconnect.jobs.repository.InterviewRepository;
import com.careerconnect.jobs.repository.JobRepository;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AdminWorkspaceServiceImpl implements AdminWorkspaceService {

  private final JobRepository jobRepository;
  private final ApplicationRepository applicationRepository;
  private final InterviewRepository interviewRepository;
  private final DomainMapper mapper;

  public AdminWorkspaceServiceImpl(
      JobRepository jobRepository,
      ApplicationRepository applicationRepository,
      InterviewRepository interviewRepository,
      DomainMapper mapper) {
    this.jobRepository = jobRepository;
    this.applicationRepository = applicationRepository;
    this.interviewRepository = interviewRepository;
    this.mapper = mapper;
  }

  @Override
  @Transactional(readOnly = true)
  public AdminAnalyticsResponse analytics() {
    Map<ApplicationStatus, Long> applicationsByStatus =
        Arrays.stream(ApplicationStatus.values())
            .collect(
                Collectors.toMap(
                    status -> status,
                    status -> applicationRepository.countByStatus(status),
                    (left, right) -> left,
                    LinkedHashMap::new));
    return new AdminAnalyticsResponse(
        jobRepository.count(),
        jobRepository.countByStatus(JobStatus.PUBLISHED),
        jobRepository.countByStatus(JobStatus.REPORTED),
        applicationRepository.count(),
        interviewRepository.count(),
        applicationsByStatus);
  }

  @Override
  @Transactional(readOnly = true)
  public List<JobResponse> reportedJobs(JobStatus status) {
    JobStatus filter = status == null ? JobStatus.REPORTED : status;
    return jobRepository.findByStatusOrderByPostedAtDesc(filter).stream()
        .map(mapper::toJobResponse)
        .toList();
  }

  @Override
  public JobResponse moderateJob(UUID id, JobStatus status) {
    if (status == JobStatus.DRAFT || status == JobStatus.REPORTED) {
      throw new BadRequestException("Moderation can only publish or close a job");
    }
    Job job =
        jobRepository
            .findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Job not found: " + id));
    job.setStatus(status);
    return mapper.toJobResponse(jobRepository.save(job));
  }
}
