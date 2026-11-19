import { MockedProvider } from "@apollo/client/testing/react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useAuth } from "../src/features/auth/AuthProvider";
import { DashboardPage } from "../src/features/dashboard/DashboardPage";
import { DASHBOARD_QUERY } from "../src/features/graphql/dashboard";
import { mockAuth } from "./auth-mock";

jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));

const mockedUseAuth = jest.mocked(useAuth);

const dashboardData = {
  dashboard: {
    __typename: "Dashboard",
    profile: {
      __typename: "Profile",
      fullName: "Asha Seeker",
      role: "JOB_SEEKER",
      headline: "Backend developer",
      yearsExperience: 4,
      skills: ["Java", "SQL"],
    },
    savedJobs: [
      {
        __typename: "Job",
        id: "20000000-0000-4000-8000-000000000001",
        title: "Saved Java Role",
        companyName: "Acme",
        location: "Bengaluru",
      },
    ],
    applications: [
      {
        __typename: "Application",
        id: "30000000-0000-4000-8000-000000000001",
        jobTitle: "Backend Engineer",
        status: "APPLIED",
        updatedAt: "2026-02-01T00:00:00.000Z",
      },
    ],
    interviews: [
      {
        __typename: "Interview",
        id: "40000000-0000-4000-8000-000000000001",
        jobTitle: "Backend Engineer",
        scheduledAt: "2026-03-01T10:00:00.000Z",
        mode: "ONLINE",
        status: "SCHEDULED",
        locationOrLink: "https://meet.example.com/interview",
      },
    ],
    recommendedJobs: [
      {
        __typename: "Job",
        id: "20000000-0000-4000-8000-000000000002",
        title: "Java Developer",
        companyName: "Globex",
        location: "Remote",
        workMode: "REMOTE",
        salaryMin: 1000000,
        salaryMax: 1500000,
        skills: ["Java", "Spring"],
      },
    ],
  },
};

function renderDashboard() {
  return render(
    <MockedProvider
      mocks={[{ request: { query: DASHBOARD_QUERY }, result: { data: dashboardData } }]}
    >
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    </MockedProvider>,
  );
}

beforeEach(() => {
  mockedUseAuth.mockReturnValue(mockAuth());
});

test("dashboard page renders data from the graphql query", async () => {
  renderDashboard();

  expect(await screen.findByText("Java Developer")).toBeInTheDocument();
  expect(screen.getByText("Saved Java Role")).toBeInTheDocument();
  expect(screen.getByText("Backend developer · 4 years experience")).toBeInTheDocument();
  expect(screen.getAllByText("APPLIED")).toHaveLength(1);
});
