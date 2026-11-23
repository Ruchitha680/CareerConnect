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
import java.util.List;
import java.util.UUID;

public interface RecruiterWorkspaceService {

  RecruiterWorkspaceResponse workspace(UUID recruiterId, UUID userId, boolean admin);

  List<JobResponse> postings(UUID recruiterId, UUID userId, boolean admin, JobStatus status);

  JobResponse createPosting(JobRequest request, UUID userId, boolean admin);

  JobResponse setPostingStatus(UUID id, JobStatusRequest request, UUID userId, boolean admin);

  List<ApplicationResponse> applicants(
      UUID recruiterId, UUID userId, boolean admin, UUID jobId, ApplicationStatus status);

  ApplicationResponse updateApplicantStatus(
      UUID id, ApplicationStatus status, UUID userId, boolean admin);

  ResumeAccessResponse resumeAccess(UUID id, UUID userId, boolean admin);

  List<InterviewResponse> interviews(UUID recruiterId, UUID userId, boolean admin);

  InterviewResponse scheduleInterview(InterviewRequest request, UUID userId, boolean admin);

  InterviewResponse updateInterviewStatus(
      UUID id, InterviewStatus status, UUID userId, boolean admin);
}
