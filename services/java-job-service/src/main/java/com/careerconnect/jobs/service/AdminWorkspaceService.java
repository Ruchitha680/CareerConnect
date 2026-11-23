package com.careerconnect.jobs.service;

import com.careerconnect.jobs.dto.AdminAnalyticsResponse;
import com.careerconnect.jobs.dto.JobResponse;
import com.careerconnect.jobs.entity.JobStatus;
import java.util.List;
import java.util.UUID;

public interface AdminWorkspaceService {

  AdminAnalyticsResponse analytics();

  List<JobResponse> reportedJobs(JobStatus status);

  JobResponse moderateJob(UUID id, JobStatus status);
}
