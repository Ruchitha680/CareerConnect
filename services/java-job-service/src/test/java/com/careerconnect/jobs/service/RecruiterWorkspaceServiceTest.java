package com.careerconnect.jobs.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.careerconnect.jobs.dto.JobStatusRequest;
import com.careerconnect.jobs.dto.ResumeAccessResponse;
import com.careerconnect.jobs.entity.Application;
import com.careerconnect.jobs.entity.ApplicationStatus;
import com.careerconnect.jobs.entity.Company;
import com.careerconnect.jobs.entity.Job;
import com.careerconnect.jobs.entity.JobStatus;
import com.careerconnect.jobs.entity.Recruiter;
import com.careerconnect.jobs.exception.ForbiddenException;
import com.careerconnect.jobs.mapper.DomainMapper;
import com.careerconnect.jobs.repository.ApplicationRepository;
import com.careerconnect.jobs.repository.InterviewRepository;
import com.careerconnect.jobs.repository.JobRepository;
import com.careerconnect.jobs.repository.RecruiterRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class RecruiterWorkspaceServiceTest {

  private static final UUID RECRUITER_ID = UUID.randomUUID();
  private static final UUID USER_ID = UUID.randomUUID();
  private static final UUID OTHER_USER_ID = UUID.randomUUID();
  private static final UUID JOB_ID = UUID.randomUUID();
  private static final UUID APPLICATION_ID = UUID.randomUUID();

  @Mock private JobRepository jobRepository;
  @Mock private ApplicationRepository applicationRepository;
  @Mock private InterviewRepository interviewRepository;
  @Mock private RecruiterRepository recruiterRepository;
  @Mock private JobService jobService;
  @Mock private InterviewService interviewService;

  private RecruiterWorkspaceServiceImpl service;

  @BeforeEach
  void setUp() {
    service =
        new RecruiterWorkspaceServiceImpl(
            jobRepository,
            applicationRepository,
            interviewRepository,
            recruiterRepository,
            jobService,
            interviewService,
            new DomainMapper());
  }

  @Test
  void workspaceRejectsAnotherRecruiter() {
    when(recruiterRepository.findById(RECRUITER_ID))
        .thenReturn(Optional.of(recruiter(RECRUITER_ID, OTHER_USER_ID)));

    assertThatThrownBy(() -> service.workspace(RECRUITER_ID, USER_ID, false))
        .isInstanceOf(ForbiddenException.class);
  }

  @Test
  void adminReadsWorkspaceCountsWithoutOwnership() {
    when(recruiterRepository.findById(RECRUITER_ID))
        .thenReturn(Optional.of(recruiter(RECRUITER_ID, OTHER_USER_ID)));
    when(jobRepository.countByRecruiterId(RECRUITER_ID)).thenReturn(4L);
    when(jobRepository.countByRecruiterIdAndStatus(RECRUITER_ID, JobStatus.PUBLISHED))
        .thenReturn(2L);
    when(applicationRepository.countByJobRecruiterId(RECRUITER_ID)).thenReturn(7L);
    when(interviewRepository.countByApplicationJobRecruiterId(RECRUITER_ID)).thenReturn(3L);
    when(applicationRepository.findByJobRecruiterIdOrderByAppliedAtDesc(RECRUITER_ID))
        .thenReturn(List.of());

    var response = service.workspace(RECRUITER_ID, USER_ID, true);

    assertThat(response.postings()).isEqualTo(4L);
    assertThat(response.publishedPostings()).isEqualTo(2L);
    assertThat(response.applicants()).isEqualTo(7L);
    assertThat(response.interviews()).isEqualTo(3L);
    assertThat(response.recentApplicants()).isEmpty();
  }

  @Test
  void setPostingStatusRejectsAnotherRecruiter() {
    when(jobRepository.findById(JOB_ID)).thenReturn(Optional.of(job(RECRUITER_ID)));
    when(recruiterRepository.findById(RECRUITER_ID))
        .thenReturn(Optional.of(recruiter(RECRUITER_ID, OTHER_USER_ID)));

    assertThatThrownBy(
            () ->
                service.setPostingStatus(
                    JOB_ID, new JobStatusRequest(JobStatus.CLOSED), USER_ID, false))
        .isInstanceOf(ForbiddenException.class);
    verify(jobRepository, never()).save(any());
  }

  @Test
  void applicantStatusUpdateRejectsAnotherRecruiter() {
    Application application = application(JOB_ID, RECRUITER_ID);
    when(applicationRepository.findById(APPLICATION_ID)).thenReturn(Optional.of(application));
    when(recruiterRepository.findById(RECRUITER_ID))
        .thenReturn(Optional.of(recruiter(RECRUITER_ID, OTHER_USER_ID)));

    assertThatThrownBy(
            () ->
                service.updateApplicantStatus(
                    APPLICATION_ID, ApplicationStatus.INTERVIEW, USER_ID, false))
        .isInstanceOf(ForbiddenException.class);
  }

  @Test
  void resumeAccessReturnsTheStoredResumeForAnOwner() {
    Application application = application(JOB_ID, RECRUITER_ID);
    application.setResumeUrl("https://example.com/resume.pdf");
    when(applicationRepository.findById(APPLICATION_ID)).thenReturn(Optional.of(application));
    when(recruiterRepository.findById(RECRUITER_ID))
        .thenReturn(Optional.of(recruiter(RECRUITER_ID, USER_ID)));

    ResumeAccessResponse response = service.resumeAccess(APPLICATION_ID, USER_ID, false);

    assertThat(response.url()).isEqualTo("https://example.com/resume.pdf");
    assertThat(response.fileName()).isEqualTo("resume-" + APPLICATION_ID + ".pdf");
    assertThat(response.expiresInSeconds()).isEqualTo(300);
  }

  private Recruiter recruiter(UUID id, UUID userId) {
    Recruiter recruiter = new Recruiter();
    recruiter.setId(id);
    recruiter.setUserId(userId);
    recruiter.setCompanyId(UUID.randomUUID());
    recruiter.setFullName("Riya Recruiter");
    return recruiter;
  }

  private Job job(UUID recruiterId) {
    Job job = new Job();
    job.setId(JOB_ID);
    job.setCompany(company());
    job.setRecruiter(recruiter(recruiterId, USER_ID));
    job.setTitle("Java Developer");
    job.setDescription("Build services");
    job.setLocation("Bengaluru");
    job.setWorkMode(com.careerconnect.jobs.entity.WorkMode.REMOTE);
    job.setEmploymentType(com.careerconnect.jobs.entity.EmploymentType.FULL_TIME);
    job.setExperienceLevel(com.careerconnect.jobs.entity.ExperienceLevel.MID);
    job.setSalaryMin(java.math.BigDecimal.TEN);
    job.setSalaryMax(java.math.BigDecimal.valueOf(20));
    job.setStatus(JobStatus.PUBLISHED);
    return job;
  }

  private Company company() {
    Company company = new Company();
    company.setId(UUID.randomUUID());
    company.setName("Acme");
    return company;
  }

  private Application application(UUID jobId, UUID recruiterId) {
    Application application = new Application();
    application.setId(APPLICATION_ID);
    application.setJob(job(recruiterId));
    application.getJob().setId(jobId);
    application.setSeekerId(UUID.randomUUID());
    application.setStatus(ApplicationStatus.APPLIED);
    return application;
  }
}
