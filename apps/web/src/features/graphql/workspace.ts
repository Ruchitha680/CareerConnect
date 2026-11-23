import { gql } from "@apollo/client";
import { useMutation, useQuery } from "@apollo/client/react";

export const RECRUITER_WORKSPACE_QUERY = gql`
  query RecruiterWorkspace($recruiterId: ID!) {
    recruiterWorkspace(recruiterId: $recruiterId) {
      recruiterId
      postings
      publishedPostings
      applicants
      interviews
      recentApplicants {
        id
        jobTitle
        seekerId
        status
        appliedAt
      }
    }
  }
`;

export const RECRUITER_POSTINGS_QUERY = gql`
  query RecruiterPostings($recruiterId: ID!, $status: JobStatus) {
    recruiterPostings(recruiterId: $recruiterId, status: $status) {
      id
      title
      companyName
      location
      workMode
      status
      postedAt
      skills
    }
  }
`;

export const APPLICANTS_QUERY = gql`
  query Applicants($recruiterId: ID!, $jobId: ID, $status: ApplicationStatus) {
    applicants(recruiterId: $recruiterId, jobId: $jobId, status: $status) {
      id
      jobId
      jobTitle
      seekerId
      resumeUrl
      coverLetter
      status
      appliedAt
    }
  }
`;

export const RESUME_ACCESS_QUERY = gql`
  query ResumeAccess($applicationId: ID!) {
    resumeAccess(applicationId: $applicationId) {
      applicationId
      url
      fileName
      expiresInSeconds
    }
  }
`;

export const RECRUITER_INTERVIEWS_QUERY = gql`
  query RecruiterInterviews($recruiterId: ID!) {
    recruiterInterviews(recruiterId: $recruiterId) {
      id
      applicationId
      jobTitle
      seekerId
      scheduledAt
      durationMinutes
      mode
      locationOrLink
      notes
      status
    }
  }
`;

export const ADMIN_ANALYTICS_QUERY = gql`
  query AdminAnalytics {
    adminAnalytics {
      jobs
      publishedJobs
      reportedJobs
      applications
      interviews
      applicationsByStatus {
        key
        count
      }
    }
  }
`;

export const MODERATED_JOBS_QUERY = gql`
  query ModeratedJobs($status: JobStatus) {
    moderatedJobs(status: $status) {
      id
      title
      companyName
      location
      status
      postedAt
    }
  }
`;

export const CREATE_JOB_POSTING_MUTATION = gql`
  mutation CreateJobPosting($input: JobPostingInput!) {
    createJobPosting(input: $input) {
      id
      title
      status
    }
  }
`;

export const SET_JOB_POSTING_STATUS_MUTATION = gql`
  mutation SetJobPostingStatus($id: ID!, $status: JobStatus!) {
    setJobPostingStatus(id: $id, status: $status) {
      id
      title
      status
    }
  }
`;

export const UPDATE_APPLICANT_STATUS_MUTATION = gql`
  mutation UpdateApplicantStatus($id: ID!, $status: ApplicationStatus!) {
    updateApplicantStatus(id: $id, status: $status) {
      id
      status
    }
  }
`;

export const SCHEDULE_RECRUITER_INTERVIEW_MUTATION = gql`
  mutation ScheduleRecruiterInterview($input: InterviewInput!) {
    scheduleRecruiterInterview(input: $input) {
      id
      jobTitle
      scheduledAt
      status
    }
  }
`;

export const UPDATE_RECRUITER_INTERVIEW_STATUS_MUTATION = gql`
  mutation UpdateRecruiterInterviewStatus($id: ID!, $status: InterviewStatus!) {
    updateRecruiterInterviewStatus(id: $id, status: $status) {
      id
      status
    }
  }
`;

export const MODERATE_JOB_MUTATION = gql`
  mutation ModerateJob($id: ID!, $status: JobStatus!) {
    moderateJob(id: $id, status: $status) {
      id
      status
    }
  }
`;

export interface WorkspaceApplicant {
  id: string;
  jobTitle: string;
  seekerId: string;
  status: string;
  appliedAt: string;
}

export interface RecruiterWorkspace {
  recruiterId: string;
  postings: number;
  publishedPostings: number;
  applicants: number;
  interviews: number;
  recentApplicants: WorkspaceApplicant[];
}

export interface WorkspacePosting {
  id: string;
  title: string;
  companyName: string;
  location: string;
  workMode: string;
  status: string;
  postedAt: string | null;
  skills: string[];
}

export interface WorkspaceApplicantDetail {
  id: string;
  jobId: string;
  jobTitle: string;
  seekerId: string;
  resumeUrl: string;
  coverLetter: string;
  status: string;
  appliedAt: string;
}

export interface WorkspaceInterview {
  id: string;
  applicationId: string;
  jobTitle: string;
  seekerId: string;
  scheduledAt: string;
  durationMinutes: number;
  mode: string;
  locationOrLink: string;
  notes: string;
  status: string;
}

export interface ResumeAccess {
  applicationId: string;
  url: string;
  fileName: string;
  expiresInSeconds: number;
}

export interface AdminAnalytics {
  jobs: number;
  publishedJobs: number;
  reportedJobs: number;
  applications: number;
  interviews: number;
  applicationsByStatus: Array<{ key: string; count: number }>;
}

export interface ModeratedJob {
  id: string;
  title: string;
  companyName: string;
  location: string;
  status: string;
  postedAt: string | null;
}

export interface RecruiterIdVariables {
  recruiterId: string;
}

export interface ApplicantsVariables extends RecruiterIdVariables {
  jobId?: string | null;
  status?: string | null;
}

export interface IdStatusVariables {
  id: string;
  status: string;
}

export interface JobPostingVariables {
  input: {
    companyId: string;
    recruiterId: string;
    title: string;
    description: string;
    location: string;
    workMode: string;
    employmentType: string;
    experienceLevel: string;
    salaryMin: number;
    salaryMax: number;
    status: string;
    skills: string[];
  };
}

export interface InterviewVariables {
  input: {
    applicationId: string;
    scheduledAt: string;
    durationMinutes: number;
    mode: string;
    locationOrLink: string;
    notes: string;
  };
}

export function useRecruiterWorkspaceQuery(variables: RecruiterIdVariables) {
  return useQuery<{ recruiterWorkspace: RecruiterWorkspace }, RecruiterIdVariables>(
    RECRUITER_WORKSPACE_QUERY,
    { variables },
  );
}

export function useRecruiterPostingsQuery(variables: RecruiterIdVariables) {
  return useQuery<{ recruiterPostings: WorkspacePosting[] }, RecruiterIdVariables>(
    RECRUITER_POSTINGS_QUERY,
    { variables },
  );
}

export function useApplicantsQuery(variables: ApplicantsVariables) {
  return useQuery<{ applicants: WorkspaceApplicantDetail[] }, ApplicantsVariables>(
    APPLICANTS_QUERY,
    { variables },
  );
}

export function useRecruiterInterviewsQuery(variables: RecruiterIdVariables) {
  return useQuery<{ recruiterInterviews: WorkspaceInterview[] }, RecruiterIdVariables>(
    RECRUITER_INTERVIEWS_QUERY,
    { variables },
  );
}

export function useAdminAnalyticsQuery() {
  return useQuery<{ adminAnalytics: AdminAnalytics }>(ADMIN_ANALYTICS_QUERY);
}

export function useModeratedJobsQuery(status: string) {
  return useQuery<{ moderatedJobs: ModeratedJob[] }, { status: string }>(MODERATED_JOBS_QUERY, {
    variables: { status },
  });
}

export function useCreateJobPostingMutation() {
  return useMutation(CREATE_JOB_POSTING_MUTATION);
}

export function useSetJobPostingStatusMutation() {
  return useMutation(SET_JOB_POSTING_STATUS_MUTATION);
}

export function useUpdateApplicantStatusMutation() {
  return useMutation(UPDATE_APPLICANT_STATUS_MUTATION);
}

export function useScheduleRecruiterInterviewMutation() {
  return useMutation(SCHEDULE_RECRUITER_INTERVIEW_MUTATION);
}

export function useUpdateRecruiterInterviewStatusMutation() {
  return useMutation(UPDATE_RECRUITER_INTERVIEW_STATUS_MUTATION);
}

export function useModerateJobMutation() {
  return useMutation(MODERATE_JOB_MUTATION);
}
