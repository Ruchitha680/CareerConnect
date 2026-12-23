import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import ProfileScreen from "../app/(app)/profile";
import { useAuth } from "../src/features/auth/AuthProvider";
import { getProfile, updateProfile } from "../src/features/profile/profile-api";

jest.mock("@apollo/client/react", () => ({
  useQuery: () => ({ loading: false, data: { dashboard: { savedJobs: [], applications: [], interviews: [], recommendedJobs: [] } } }),
}));
jest.mock("expo-router", () => ({ router: { replace: jest.fn() } }));
jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));
jest.mock("../src/features/profile/profile-api", () => ({
  getProfile: jest.fn(),
  updateProfile: jest.fn(),
}));

const mockedUseAuth = jest.mocked(useAuth);
const mockedGetProfile = jest.mocked(getProfile);
const mockedUpdateProfile = jest.mocked(updateProfile);

const profile = {
  userId: "seeker-1",
  email: "seeker@careerconnect.local",
  fullName: "Asha Seeker",
  role: "JOB_SEEKER",
  phone: null,
  avatarUrl: null,
  headline: "Backend developer",
  summary: "Builds APIs.",
  location: "Bengaluru",
  yearsExperience: 4,
  desiredSalaryMin: null,
  desiredSalaryMax: null,
  skills: ["Java", "SQL"],
  links: {},
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-02T00:00:00Z",
};

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  mockedUseAuth.mockReturnValue({
    accessToken: "access-1",
    user: { id: "seeker-1", fullName: "Asha Seeker", email: "seeker@careerconnect.local", role: "JOB_SEEKER" },
    logout: jest.fn(),
  } as any);
  mockedGetProfile.mockResolvedValue(profile as any);
  mockedUpdateProfile.mockResolvedValue({ ...profile, headline: "Senior backend developer" } as any);
});

test("profile screen edits and saves profile", async () => {
  const view = await render(<ProfileScreen />);

  expect(await view.findByText("Backend developer")).toBeTruthy();
  await act(async () => {
    fireEvent.press(view.getByRole("button", { name: "Edit profile" }));
  });
  await act(async () => {
    fireEvent.changeText(view.getByLabelText("Headline"), "Senior backend developer");
  });
  await act(async () => {
    fireEvent.press(view.getByRole("button", { name: "Save profile" }));
  });

  await waitFor(() =>
    expect(mockedUpdateProfile).toHaveBeenCalledWith(
      "seeker-1",
      expect.objectContaining({ headline: "Senior backend developer", skills: ["Java", "SQL"] }),
      "access-1",
    ),
  );
});
