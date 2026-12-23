import { act, fireEvent, render, waitFor } from "@testing-library/react-native";
import CompanyProfileScreen from "../app/(app)/company-profile";
import { useAuth } from "../src/features/auth/AuthProvider";
import {
  createCompanyReview,
  deleteMyCompanyReview,
  getCompany,
  listCompanyReviews,
  updateMyCompanyReview,
} from "../src/features/jobs/jobs-api";

jest.mock("expo-router", () => ({ useLocalSearchParams: () => ({ id: "company-1" }) }));
jest.mock("../src/features/auth/AuthProvider", () => ({ useAuth: jest.fn() }));
jest.mock("../src/features/jobs/jobs-api", () => ({
  createCompanyReview: jest.fn(),
  deleteMyCompanyReview: jest.fn(),
  getCompany: jest.fn(),
  listCompanyReviews: jest.fn(),
  updateMyCompanyReview: jest.fn(),
}));

const mockedUseAuth = jest.mocked(useAuth);
const mockedGetCompany = jest.mocked(getCompany);
const mockedListReviews = jest.mocked(listCompanyReviews);
const mockedCreateReview = jest.mocked(createCompanyReview);
const mockedUpdateReview = jest.mocked(updateMyCompanyReview);
const mockedDeleteReview = jest.mocked(deleteMyCompanyReview);

const company = {
  id: "company-1",
  name: "Acme",
  website: "https://acme.example.com",
  logoUrl: null,
  description: "Builds things.",
  createdAt: "2026-01-01T00:00:00Z",
};

const emptyReviews = { companyId: "company-1", averageRating: 0, reviewCount: 0, reviews: [] };
const ownReview = {
  id: "review-1",
  companyId: "company-1",
  seekerId: "seeker-1",
  rating: 3,
  title: "Good",
  body: "Solid team.",
  createdAt: "2026-02-01T09:00:00Z",
};

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  mockedUseAuth.mockReturnValue({
    accessToken: "access-1",
    user: { id: "seeker-1", role: "JOB_SEEKER" },
  } as ReturnType<typeof useAuth>);
  mockedGetCompany.mockResolvedValue(company);
  mockedListReviews.mockResolvedValue(emptyReviews);
  mockedCreateReview.mockResolvedValue(ownReview);
  mockedUpdateReview.mockResolvedValue({ ...ownReview, rating: 4 });
  mockedDeleteReview.mockResolvedValue(undefined);
});

describe("company profile screen", () => {
  test("submits a review using the star rating picker", async () => {
    const view = await render(<CompanyProfileScreen />);

    expect(await view.findByText("Acme")).toBeTruthy();
    await act(async () => {
      fireEvent.press(view.getByRole("button", { name: "4 stars" }));
    });
    await act(async () => {
      fireEvent.changeText(view.getByLabelText("Your review"), "Great culture.");
    });
    await act(async () => {
      fireEvent.press(view.getByRole("button", { name: "Submit review" }));
    });

    expect(mockedCreateReview).toHaveBeenCalledWith(
      "company-1",
      { rating: 4, title: "", body: "Great culture." },
      "access-1",
    );
  });

  test("prefills and updates my existing review", async () => {
    mockedListReviews.mockResolvedValue({
      ...emptyReviews,
      averageRating: 3,
      reviewCount: 1,
      reviews: [ownReview],
    });
    const view = await render(<CompanyProfileScreen />);

    await act(async () => {
      fireEvent.press(await view.findByRole("button", { name: "Edit my review" }));
    });
    await act(async () => {
      fireEvent.press(await view.findByRole("button", { name: "5 stars" }));
    });
    await act(async () => {
      fireEvent.press(view.getByRole("button", { name: "Save changes" }));
    });

    await waitFor(() =>
      expect(mockedUpdateReview).toHaveBeenCalledWith(
        "company-1",
        { rating: 5, title: "Good", body: "Solid team." },
        "access-1",
      ),
    );
  });

  test("deletes my review and shows the form again", async () => {
    mockedListReviews
      .mockResolvedValueOnce({
        ...emptyReviews,
        averageRating: 3,
        reviewCount: 1,
        reviews: [ownReview],
      })
      .mockResolvedValueOnce(emptyReviews);
    const view = await render(<CompanyProfileScreen />);

    await act(async () => {
      fireEvent.press(await view.findByRole("button", { name: "Delete my review" }));
    });

    await waitFor(() => expect(mockedDeleteReview).toHaveBeenCalledWith("company-1", "access-1"));
    expect(await view.findByRole("button", { name: "Submit review" })).toBeTruthy();
  });
});
