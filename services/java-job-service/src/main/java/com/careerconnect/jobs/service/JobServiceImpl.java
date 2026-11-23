package com.careerconnect.jobs.service;

import com.careerconnect.jobs.dto.JobRequest;
import com.careerconnect.jobs.dto.JobResponse;
import com.careerconnect.jobs.dto.JobSearchRequest;
import com.careerconnect.jobs.dto.PagedResponse;
import com.careerconnect.jobs.entity.Company;
import com.careerconnect.jobs.entity.Job;
import com.careerconnect.jobs.entity.Recruiter;
import com.careerconnect.jobs.entity.SavedJob;
import com.careerconnect.jobs.entity.SavedJobId;
import com.careerconnect.jobs.exception.BadRequestException;
import com.careerconnect.jobs.exception.ResourceNotFoundException;
import com.careerconnect.jobs.mapper.DomainMapper;
import com.careerconnect.jobs.repository.CompanyRepository;
import com.careerconnect.jobs.repository.JobRepository;
import com.careerconnect.jobs.repository.JobSpecifications;
import com.careerconnect.jobs.repository.RecruiterRepository;
import com.careerconnect.jobs.repository.SavedJobRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class JobServiceImpl implements JobService {

  private final JobRepository jobRepository;
  private final CompanyRepository companyRepository;
  private final RecruiterRepository recruiterRepository;
  private final SavedJobRepository savedJobRepository;
  private final DomainMapper mapper;

  public JobServiceImpl(
      JobRepository jobRepository,
      CompanyRepository companyRepository,
      RecruiterRepository recruiterRepository,
      SavedJobRepository savedJobRepository,
      DomainMapper mapper) {
    this.jobRepository = jobRepository;
    this.companyRepository = companyRepository;
    this.recruiterRepository = recruiterRepository;
    this.savedJobRepository = savedJobRepository;
    this.mapper = mapper;
  }

  @Override
  @Transactional(readOnly = true)
  public PagedResponse<JobResponse> search(JobSearchRequest request, Pageable pageable) {
    Page<Job> jobs =
        jobRepository.findAll(JobSpecifications.from(request), pageable);
    return new PagedResponse<>(
        jobs.getContent().stream().map(mapper::toJobResponse).toList(),
        jobs.getNumber(),
        jobs.getSize(),
        jobs.getTotalElements(),
        jobs.getTotalPages(),
        jobs.isLast());
  }

  @Override
  @Transactional(readOnly = true)
  public JobResponse get(UUID id) {
    return jobRepository
        .findById(id)
        .map(mapper::toJobResponse)
        .orElseThrow(() -> new ResourceNotFoundException("Job not found: " + id));
  }

  @Override
  public JobResponse create(JobRequest request) {
    Company company = findCompany(request.companyId());
    Recruiter recruiter = findRecruiter(request.recruiterId(), request.companyId());
    return mapper.toJobResponse(
        jobRepository.save(mapper.toJob(request, company, recruiter)));
  }

  @Override
  public JobResponse update(UUID id, JobRequest request) {
    Job job =
        jobRepository
            .findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Job not found: " + id));
    Company company = findCompany(request.companyId());
    Recruiter recruiter = findRecruiter(request.recruiterId(), request.companyId());
    mapper.updateJob(job, request, company, recruiter);
    return mapper.toJobResponse(jobRepository.save(job));
  }

  @Override
  public void delete(UUID id) {
    if (!jobRepository.existsById(id)) {
      throw new ResourceNotFoundException("Job not found: " + id);
    }
    jobRepository.deleteById(id);
  }

  @Override
  public void saveJob(UUID jobId, UUID userId) {
    if (!jobRepository.existsById(jobId)) {
      throw new ResourceNotFoundException("Job not found: " + jobId);
    }
    SavedJobId id = new SavedJobId(userId, jobId);
    if (!savedJobRepository.existsById(id)) {
      savedJobRepository.save(new SavedJob(id));
    }
  }

  @Override
  public void unsaveJob(UUID jobId, UUID userId) {
    SavedJobId id = new SavedJobId(userId, jobId);
    if (!savedJobRepository.existsById(id)) {
      throw new ResourceNotFoundException("Saved job not found: " + jobId);
    }
    savedJobRepository.deleteById(id);
  }

  @Override
  @Transactional(readOnly = true)
  public List<JobResponse> listSavedJobs(UUID userId) {
    List<UUID> jobIds = savedJobRepository.findByUserId(userId).stream().map(saved -> saved.getId().getJobId()).toList();
    return jobRepository.findAllById(jobIds).stream().map(mapper::toJobResponse).toList();
  }

  private Company findCompany(UUID id) {
    return companyRepository
        .findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Company not found: " + id));
  }

  private Recruiter findRecruiter(UUID recruiterId, UUID companyId) {
    Recruiter recruiter =
        recruiterRepository
            .findById(recruiterId)
            .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found: " + recruiterId));
    if (!recruiter.getCompanyId().equals(companyId)) {
      throw new BadRequestException("Recruiter does not belong to the selected company");
    }
    return recruiter;
  }
}
