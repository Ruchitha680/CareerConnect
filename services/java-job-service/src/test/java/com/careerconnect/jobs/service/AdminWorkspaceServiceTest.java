package com.careerconnect.jobs.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

import com.careerconnect.jobs.dto.AdminAnalyticsResponse;
import com.careerconnect.jobs.entity.ApplicationStatus;
import com.careerconnect.jobs.entity.Company;
import com.careerconnect.jobs.entity.Job;
import com.careerconnect.jobs.entity.JobStatus;
import com.careerconnect.jobs.entity.Recruiter;
import com.careerconnect.jobs.entity.WorkMode;
import com.careerconnect.jobs.entity.EmploymentType;
import com.careerconnect.jobs.entity.ExperienceLevel;
import com.careerconnect.jobs.exception.BadRequestException;
import com.careerconnect.jobs.mapper.DomainMapper;
import com.careerconnect.jobs.repository.ApplicationRepository;
import com.careerconnect.jobs.repository.InterviewRepository;
import com.careerconnect.jobs.repository.JobRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class AdminWorkspaceServiceTest {

  private static final UUID JOB_ID = UUID.randomUUID();

  @Mock private JobRepository jobRepository;
  @Mock private ApplicationRepository applicationRepository;
  @Mock private InterviewRepository interviewRepository;

  private AdminWorkspaceServiceImpl service;

  @BeforeEach
  void setUp() {
    service =
        new AdminWorkspaceServiceImpl(
            jobRepository, applicationRepository, interviewRepository, new DomainMapper());
  }

  @Test
  void analyticsCountsJobsApplicationsAndInterviews() {
    when(jobRepository.count()).thenReturn(10L);
    when(jobRepository.countByStatus(JobStatus.PUBLISHED)).thenReturn(6L);
    when(jobRepository.countByStatus(JobStatus.REPORTED)).thenReturn(2L);
    when(applicationRepository.count()).thenReturn(30L);
    when(interviewRepository.count()).thenReturn(9L);
    when(applicationRepository.countByStatus(ApplicationStatus.APPLIED)).thenReturn(20L);
    when(applicationRepository.countByStatus(ApplicationStatus.ASSESSMENT)).thenReturn(0L);
    when(applicationRepository.countByStatus(ApplicationStatus.INTERVIEW)).thenReturn(10L);
    when(applicationRepository.countByStatus(ApplicationStatus.SELECTED)).thenReturn(0L);
    when(applicationRepository.countByStatus(ApplicationStatus.REJECTED)).thenReturn(0L);

    AdminAnalyticsResponse response = service.analytics();

    assertThat(response.jobs()).isEqualTo(10L);
    assertThat(response.publishedJobs()).isEqualTo(6L);
    assertThat(response.reportedJobs()).isEqualTo(2L);
    assertThat(response.applications()).isEqualTo(30L);
    assertThat(response.interviews()).isEqualTo(9L);
    assertThat(response.applicationsByStatus().get(ApplicationStatus.APPLIED)).isEqualTo(20L);
    assertThat(response.applicationsByStatus().get(ApplicationStatus.INTERVIEW)).isEqualTo(10L);
  }

  @Test
  void moderateJobRejectsReportedStatus() {
    assertThatThrownBy(() -> service.moderateJob(JOB_ID, JobStatus.REPORTED))
        .isInstanceOf(BadRequestException.class);
  }

  @Test
  void moderateJobClosesAReportedPosting() {
    Job job = job(JobStatus.REPORTED);
    when(jobRepository.findById(JOB_ID)).thenReturn(Optional.of(job));
    when(jobRepository.save(job)).thenReturn(job);

    var response = service.moderateJob(JOB_ID, JobStatus.CLOSED);

    assertThat(response.status()).isEqualTo(JobStatus.CLOSED);
  }

  @Test
  void reportedJobsDefaultsToReportedStatus() {
    when(jobRepository.findByStatusOrderByPostedAtDesc(JobStatus.REPORTED))
        .thenReturn(List.of(job(JobStatus.REPORTED)));

    var response = service.reportedJobs(null);

    assertThat(response).hasSize(1);
    assertThat(response.get(0).status()).isEqualTo(JobStatus.REPORTED);
  }

  private Job job(JobStatus status) {
    Job job = new Job();
    job.setId(JOB_ID);
    Company company = new Company();
    company.setId(UUID.randomUUID());
    company.setName("Acme");
    Recruiter recruiter = new Recruiter();
    recruiter.setId(UUID.randomUUID());
    recruiter.setUserId(UUID.randomUUID());
    recruiter.setCompanyId(company.getId());
    recruiter.setFullName("Riya Recruiter");
    job.setCompany(company);
    job.setRecruiter(recruiter);
    job.setTitle("Java Developer");
    job.setDescription("Build services");
    job.setLocation("Bengaluru");
    job.setWorkMode(WorkMode.REMOTE);
    job.setEmploymentType(EmploymentType.FULL_TIME);
    job.setExperienceLevel(ExperienceLevel.MID);
    job.setSalaryMin(BigDecimal.TEN);
    job.setSalaryMax(BigDecimal.valueOf(20));
    job.setStatus(status);
    return job;
  }
}
