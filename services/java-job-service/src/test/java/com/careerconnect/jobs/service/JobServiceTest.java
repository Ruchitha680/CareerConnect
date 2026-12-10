package com.careerconnect.jobs.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.careerconnect.jobs.dto.JobRequest;
import com.careerconnect.jobs.dto.JobResponse;
import com.careerconnect.jobs.dto.JobSearchRequest;
import com.careerconnect.jobs.dto.PagedResponse;
import com.careerconnect.jobs.entity.Company;
import com.careerconnect.jobs.entity.EmploymentType;
import com.careerconnect.jobs.entity.ExperienceLevel;
import com.careerconnect.jobs.entity.Job;
import com.careerconnect.jobs.entity.JobStatus;
import com.careerconnect.jobs.entity.Recruiter;
import com.careerconnect.jobs.entity.SavedJob;
import com.careerconnect.jobs.entity.SavedJobId;
import com.careerconnect.jobs.entity.WorkMode;
import com.careerconnect.jobs.exception.BadRequestException;
import com.careerconnect.jobs.exception.ResourceNotFoundException;
import com.careerconnect.jobs.mapper.DomainMapper;
import com.careerconnect.jobs.repository.CompanyRepository;
import com.careerconnect.jobs.repository.JobRepository;
import com.careerconnect.jobs.repository.RecruiterRepository;
import com.careerconnect.jobs.repository.SavedJobRepository;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentMatchers;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

@ExtendWith(MockitoExtension.class)
class JobServiceTest {

  @Mock private JobRepository jobRepository;
  @Mock private CompanyRepository companyRepository;
  @Mock private RecruiterRepository recruiterRepository;
  @Mock private SavedJobRepository savedJobRepository;

  private JobService service;

  @BeforeEach
  void setUp() {
    service =
        new JobServiceImpl(
            jobRepository,
            companyRepository,
            recruiterRepository,
            savedJobRepository,
            new DomainMapper());
  }

  @Test
  void searchMapsPagedResults() {
    Pageable pageable = PageRequest.of(0, 20);
    when(jobRepository.findAll(ArgumentMatchers.<Specification<Job>>any(), eq(pageable)))
        .thenReturn(new PageImpl<>(List.of(sampleJob()), pageable, 1));

    PagedResponse<JobResponse> result =
        service.search(
            new JobSearchRequest("java", null, null, null, null, null, null, Set.of(), null),
            pageable);

    assertEquals(1, result.content().size());
    assertEquals(1, result.totalElements());
    assertEquals("Java Developer", result.content().get(0).title());
  }

  @Test
  void getThrowsWhenJobIsMissing() {
    UUID id = UUID.randomUUID();
    when(jobRepository.findById(id)).thenReturn(Optional.empty());

    assertThrows(ResourceNotFoundException.class, () -> service.get(id));
  }

  @Test
  void createSavesJobForValidCompanyAndRecruiter() {
    UUID companyId = UUID.randomUUID();
    UUID recruiterId = UUID.randomUUID();
    when(companyRepository.findById(companyId)).thenReturn(Optional.of(sampleCompany(companyId)));
    when(recruiterRepository.findById(recruiterId))
        .thenReturn(Optional.of(sampleRecruiter(recruiterId, companyId)));
    when(jobRepository.save(any(Job.class)))
        .thenAnswer(
            invocation -> {
              Job job = invocation.getArgument(0);
              job.setId(UUID.randomUUID());
              return job;
            });

    JobResponse result = service.create(jobRequest(companyId, recruiterId));

    assertEquals("Java Developer", result.title());
    assertEquals("TechNova", result.companyName());
    assertEquals(JobStatus.PUBLISHED, result.status());
    verify(jobRepository).save(any(Job.class));
  }

  @Test
  void updateRejectsRecruiterFromAnotherCompany() {
    UUID jobId = UUID.randomUUID();
    UUID companyId = UUID.randomUUID();
    UUID otherCompanyId = UUID.randomUUID();
    UUID recruiterId = UUID.randomUUID();
    when(jobRepository.findById(jobId)).thenReturn(Optional.of(sampleJob()));
    when(companyRepository.findById(companyId)).thenReturn(Optional.of(sampleCompany(companyId)));
    when(recruiterRepository.findById(recruiterId))
        .thenReturn(Optional.of(sampleRecruiter(recruiterId, otherCompanyId)));

    assertThrows(
        BadRequestException.class, () -> service.update(jobId, jobRequest(companyId, recruiterId)));
    verify(jobRepository, never()).save(any(Job.class));
  }

  @Test
  void saveJobDoesNotDuplicateSavedJob() {
    UUID jobId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();
    when(jobRepository.existsById(jobId)).thenReturn(true);
    when(savedJobRepository.existsById(any(SavedJobId.class))).thenReturn(false);

    service.saveJob(jobId, userId);

    verify(savedJobRepository).save(any());
  }

  @Test
  void unsaveJobThrowsWhenSavedJobIsMissing() {
    when(savedJobRepository.existsById(any(SavedJobId.class))).thenReturn(false);

    assertThrows(
        ResourceNotFoundException.class,
        () -> service.unsaveJob(UUID.randomUUID(), UUID.randomUUID()));
  }

  @Test
  void listSavedJobsMapsSavedJobIdsToJobResponses() {
    UUID userId = UUID.randomUUID();
    UUID jobId = UUID.randomUUID();
    when(savedJobRepository.findByUserId(userId))
        .thenReturn(List.of(new SavedJob(new SavedJobId(userId, jobId))));
    when(jobRepository.findAllById(List.of(jobId))).thenReturn(List.of(sampleJob()));

    List<JobResponse> result = service.listSavedJobs(userId);

    assertEquals(1, result.size());
    assertEquals("Java Developer", result.get(0).title());
  }

  private Job sampleJob() {
    UUID companyId = UUID.randomUUID();
    Job job = new Job();
    job.setId(UUID.randomUUID());
    job.setCompany(sampleCompany(companyId));
    job.setRecruiter(sampleRecruiter(UUID.randomUUID(), companyId));
    job.setTitle("Java Developer");
    job.setDescription("Build Spring Boot services.");
    job.setLocation("Bengaluru");
    job.setWorkMode(WorkMode.REMOTE);
    job.setEmploymentType(EmploymentType.FULL_TIME);
    job.setExperienceLevel(ExperienceLevel.MID);
    job.setSalaryMin(new BigDecimal("90000"));
    job.setSalaryMax(new BigDecimal("130000"));
    job.setStatus(JobStatus.PUBLISHED);
    job.setSkills(Set.of("Java", "Spring Boot"));
    return job;
  }

  private Company sampleCompany(UUID id) {
    Company company = new Company();
    company.setId(id);
    company.setName("TechNova");
    return company;
  }

  private Recruiter sampleRecruiter(UUID id, UUID companyId) {
    Recruiter recruiter = new Recruiter();
    recruiter.setId(id);
    recruiter.setCompanyId(companyId);
    recruiter.setFullName("Ravi Recruiter");
    return recruiter;
  }

  private JobRequest jobRequest(UUID companyId, UUID recruiterId) {
    return new JobRequest(
        companyId,
        recruiterId,
        "Java Developer",
        "Build Spring Boot services.",
        "Bengaluru",
        WorkMode.REMOTE,
        EmploymentType.FULL_TIME,
        ExperienceLevel.MID,
        new BigDecimal("90000"),
        new BigDecimal("130000"),
        JobStatus.PUBLISHED,
        null,
        Set.of("Java", "Spring Boot"));
  }
}
