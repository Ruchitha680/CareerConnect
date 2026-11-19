import { gql } from "@apollo/client";
import { useMutation, useQuery } from "@apollo/client/react";

export const DASHBOARD_QUERY = gql`
  query Dashboard {
    dashboard {
      profile {
        fullName
        role
        headline
        yearsExperience
        skills
      }
      savedJobs {
        id
        title
        companyName
        location
      }
      applications {
        id
        jobTitle
        status
        updatedAt
      }
      interviews {
        id
        jobTitle
        scheduledAt
        mode
        status
        locationOrLink
      }
      recommendedJobs {
        id
        title
        companyName
        location
        workMode
        salaryMin
        salaryMax
        skills
      }
    }
  }
`;

export const SAVE_JOB_MUTATION = gql`
  mutation SaveJob($id: ID!) {
    saveJob(id: $id)
  }
`;

export const UNSAVE_JOB_MUTATION = gql`
  mutation UnsaveJob($id: ID!) {
    unsaveJob(id: $id)
  }
`;

export interface DashboardJob {
  id: string;
  title: string;
  companyName: string;
  location: string;
  workMode?: string;
  salaryMin?: number | null;
  salaryMax?: number | null;
  skills?: string[];
}

export interface DashboardApplication {
  id: string;
  jobTitle: string;
  status: string;
  updatedAt: string;
}

export interface DashboardInterview {
  id: string;
  jobTitle: string;
  scheduledAt: string;
  mode: string;
  status: string;
  locationOrLink: string;
}

export interface DashboardData {
  dashboard: {
    profile: {
      fullName: string;
      role: string;
      headline: string | null;
      yearsExperience: number;
      skills: string[];
    };
    savedJobs: DashboardJob[];
    applications: DashboardApplication[];
    interviews: DashboardInterview[];
    recommendedJobs: DashboardJob[];
  };
}

export interface JobIdVariables {
  id: string;
}

export function useDashboardQuery() {
  return useQuery<DashboardData>(DASHBOARD_QUERY);
}

export function useSaveJobMutation() {
  return useMutation<{ saveJob: boolean }, JobIdVariables>(SAVE_JOB_MUTATION, {
    refetchQueries: [{ query: DASHBOARD_QUERY }],
  });
}

export function useUnsaveJobMutation() {
  return useMutation<{ unsaveJob: boolean }, JobIdVariables>(UNSAVE_JOB_MUTATION, {
    refetchQueries: [{ query: DASHBOARD_QUERY }],
  });
}
