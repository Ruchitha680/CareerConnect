import { gql } from "@apollo/client";

export const DASHBOARD_QUERY = gql`
  query MobileDashboard {
    dashboard {
      savedJobs {
        id
      }
      applications {
        id
        status
      }
      interviews {
        id
        status
      }
      recommendedJobs {
        id
        title
        companyName
      }
    }
  }
`;

export interface DashboardSummary {
  dashboard: {
    savedJobs: Array<{ id: string }>;
    applications: Array<{ id: string; status: string }>;
    interviews: Array<{ id: string; status: string }>;
    recommendedJobs: Array<{ id: string; title: string; companyName: string }>;
  };
}
