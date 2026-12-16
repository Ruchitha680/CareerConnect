package com.careerconnect.jobs.service;

import com.careerconnect.jobs.dto.JobRequest;
import com.careerconnect.jobs.dto.JobResponse;
import com.careerconnect.jobs.dto.JobSearchRequest;
import com.careerconnect.jobs.dto.PagedResponse;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Pageable;

public interface JobService {

  PagedResponse<JobResponse> search(JobSearchRequest request, Pageable pageable);

  JobResponse get(UUID id);

  JobResponse create(JobRequest request);

  JobResponse update(UUID id, JobRequest request);

  void delete(UUID id);

  void saveJob(UUID jobId, UUID userId);

  void unsaveJob(UUID jobId, UUID userId);

  List<JobResponse> listSavedJobs(UUID userId);

  List<JobResponse> recommend(List<String> skills, int limit);
}
