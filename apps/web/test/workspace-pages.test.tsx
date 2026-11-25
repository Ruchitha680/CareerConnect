import { MockedProvider } from "@apollo/client/testing/react";
import { render, screen } from "@testing-library/react";
import type { ComponentProps, ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { AdminAnalyticsPage } from "../src/features/admin/AdminAnalyticsPage";
import { useAuth } from "../src/features/auth/AuthProvider";
import { ENGAGEMENT_ANALYTICS_QUERY } from "../src/features/graphql/notifications";
import {
  ADMIN_ANALYTICS_QUERY,
  RECRUITER_POSTINGS_QUERY,
  RECRUITER_WORKSPACE_QUERY,
} from "../src/features/graphql/workspace";
import { PostingsPage } from "../src/features/recruiter/PostingsPage";
import { RecruiterDashboardPage } from "../src/features/recruiter/RecruiterDashboardPage";
import { mockAuth, sampleUser } from "./auth-mock";

jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));

const mockedUseAuth = jest.mocked(useAuth);
const recruiterId = sampleUser.id;

function renderWithMocks(
  element: ReactNode,
  mocks: ComponentProps<typeof MockedProvider>["mocks"],
) {
  return render(
    <MockedProvider mocks={mocks}>
      <MemoryRouter>{element}</MemoryRouter>
    </MockedProvider>,
  );
}

beforeEach(() => {
  mockedUseAuth.mockReturnValue(mockAuth({ user: { ...sampleUser, role: "RECRUITER" } }));
});

test("recruiter dashboard shows workspace counts", async () => {
  const mocks = [
    {
      request: { query: RECRUITER_WORKSPACE_QUERY, variables: { recruiterId } },
      result: {
        data: {
          recruiterWorkspace: {
            __typename: "RecruiterWorkspace",
            recruiterId,
            postings: 4,
            publishedPostings: 2,
            applicants: 7,
            interviews: 3,
            recentApplicants: [
              {
                __typename: "Application",
                id: "40000000-0000-4000-8000-000000000001",
                jobTitle: "Java Developer",
                seekerId: "10000000-0000-4000-8000-000000000002",
                status: "APPLIED",
                appliedAt: "2026-02-01T00:00:00.000Z",
              },
            ],
          },
        },
      },
    },
  ];

  renderWithMocks(<RecruiterDashboardPage />, mocks);

  expect(await screen.findByText("Java Developer")).toBeInTheDocument();
  expect(screen.getByText("4")).toBeInTheDocument();
  expect(screen.getByText("7")).toBeInTheDocument();
});

test("postings page lists recruiter-owned jobs", async () => {
  const mocks = [
    {
      request: { query: RECRUITER_POSTINGS_QUERY, variables: { recruiterId } },
      result: {
        data: {
          recruiterPostings: [
            {
              __typename: "Job",
              id: "30000000-0000-4000-8000-000000000001",
              title: "Java Developer",
              companyName: "TechNova",
              location: "Bengaluru",
              workMode: "REMOTE",
              status: "PUBLISHED",
              postedAt: "2026-02-01T09:00:00Z",
              skills: ["Java"],
            },
          ],
        },
      },
    },
  ];

  renderWithMocks(<PostingsPage />, mocks);

  expect(await screen.findByText("Java Developer")).toBeInTheDocument();
  expect(screen.getByText(/TechNova/)).toBeInTheDocument();
});

test("admin analytics page shows platform counts", async () => {
  mockedUseAuth.mockReturnValue(mockAuth({ user: { ...sampleUser, role: "ADMIN" } }));
  const mocks = [
    {
      request: { query: ADMIN_ANALYTICS_QUERY },
      result: {
        data: {
          adminAnalytics: {
            __typename: "AdminAnalytics",
            jobs: 10,
            publishedJobs: 6,
            reportedJobs: 2,
            applications: 30,
            interviews: 9,
            applicationsByStatus: [
              { __typename: "StatusCount", key: "APPLIED", count: 20 },
              { __typename: "StatusCount", key: "INTERVIEW", count: 10 },
            ],
          },
        },
      },
    },
    {
      request: { query: ENGAGEMENT_ANALYTICS_QUERY },
      result: {
        data: {
          engagementAnalytics: {
            __typename: "EngagementAnalytics",
            notificationsTotal: 12,
            unreadNotifications: 3,
            deviceTokens: 4,
            notificationsByType: [
              { __typename: "NamedCount", key: "APPLICATION_STATUS", count: 8 },
              { __typename: "NamedCount", key: "INTERVIEW_REMINDER", count: 4 },
            ],
            eventsByDay: [
              { __typename: "NamedCount", key: "2026-02-01", count: 1 },
              { __typename: "NamedCount", key: "2026-02-02", count: 2 },
            ],
          },
        },
      },
    },
  ];

  renderWithMocks(<AdminAnalyticsPage />, mocks);

  expect(await screen.findByText("30")).toBeInTheDocument();
  expect(screen.getByText("APPLIED")).toBeInTheDocument();
  expect(await screen.findByText("Notifications by type")).toBeInTheDocument();
  expect(await screen.findByText("12")).toBeInTheDocument();
});
