import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { useAuth } from "../src/features/auth/AuthProvider";
import { ProfilePage } from "../src/features/profile/ProfilePage";
import * as profileApi from "../src/features/profile/profile-api";
import { mockAuth } from "./auth-mock";

jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));
jest.mock("../src/features/profile/profile-api");

const mockedUseAuth = jest.mocked(useAuth);
const mockedProfileApi = jest.mocked(profileApi);

const profile = {
  userId: "10000000-0000-4000-8000-000000000001",
  email: "seeker@careerconnect.local",
  fullName: "Asha Seeker",
  role: "JOB_SEEKER" as const,
  phone: null,
  avatarUrl: null,
  headline: "Backend developer",
  summary: "Builds APIs.",
  location: "Bengaluru",
  yearsExperience: 4,
  desiredSalaryMin: 900000,
  desiredSalaryMax: 1400000,
  skills: ["Java", "SQL"],
  links: { github: "https://github.com/asha" },
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-02T00:00:00Z",
};

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/profile"]}>
      <Routes>
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  mockedUseAuth.mockReturnValue(mockAuth());
  mockedProfileApi.getProfile.mockResolvedValue(profile);
  mockedProfileApi.updateProfile.mockResolvedValue({ ...profile, headline: "Senior backend developer" });
});

test("profile page loads and saves profile changes", async () => {
  renderPage();

  expect(await screen.findByDisplayValue("Backend developer")).toBeInTheDocument();
  expect(screen.getByDisplayValue("Java, SQL")).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText("Headline"), {
    target: { value: "Senior backend developer" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save profile" }));

  await waitFor(() =>
    expect(mockedProfileApi.updateProfile).toHaveBeenCalledWith(
      "10000000-0000-4000-8000-000000000001",
      expect.objectContaining({
        headline: "Senior backend developer",
        skills: ["Java", "SQL"],
        links: { github: "https://github.com/asha" },
      }),
      "access-token",
    ),
  );
  expect(await screen.findByText("Profile saved")).toBeInTheDocument();
});
