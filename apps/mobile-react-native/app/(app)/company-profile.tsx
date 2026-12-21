import { useCallback, useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { Alert, View } from "react-native";
import type { Company, CompanyReviews } from "../../src/types/jobs";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Label,
  LoadingState,
  Screen,
  SectionTitle,
  TextField,
  Title,
} from "../../src/components/ui";
import { useAuth } from "../../src/features/auth/AuthProvider";
import {
  createCompanyReview,
  deleteMyCompanyReview,
  getCompany,
  listCompanyReviews,
  updateMyCompanyReview,
} from "../../src/features/jobs/jobs-api";
import { errorMessage } from "../../src/lib/api";

export default function CompanyProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { accessToken, user } = useAuth();
  const [company, setCompany] = useState<Company | null>(null);
  const [reviews, setReviews] = useState<CompanyReviews | null>(null);
  const [rating, setRating] = useState("5");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    if (!accessToken || !id) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [companyResult, reviewsResult] = await Promise.all([
        getCompany(id, accessToken),
        listCompanyReviews(id, accessToken),
      ]);
      setCompany(companyResult);
      setReviews(reviewsResult);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, [accessToken, id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function submit() {
    if (!accessToken || !user || !id) {
      return;
    }
    if (!body.trim()) {
      Alert.alert("Missing review", "Write a short review before submitting.");
      return;
    }
    setSubmitting(true);
    try {
      await createCompanyReview(
        id,
        {
          rating: Number(rating),
          title: title.trim(),
          body: body.trim(),
        },
        accessToken,
      );
      setTitle("");
      setBody("");
      setRating("5");
      setReviews(await listCompanyReviews(id, accessToken));
      Alert.alert("Review submitted", "Thanks for sharing your experience.");
    } catch (cause) {
      Alert.alert("Could not submit review", errorMessage(cause));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <LoadingState message="Loading company..." />;
  }
  if (error || !company) {
    return <ErrorState message={error ?? "Company not found."} onRetry={() => void load()} />;
  }

  const isSeeker = user?.role === "JOB_SEEKER";
  const myReview = reviews?.reviews.find((r) => r.seekerId === user?.id) ?? null;
  const alreadyReviewed = Boolean(myReview);

  return (
    <Screen>
      <Label>Company</Label>
      <Title>{company.name}</Title>
      {company.website ? <Label>{company.website}</Label> : null}
      {reviews && reviews.reviewCount > 0 ? (
        <Badge>
          {reviews.averageRating.toFixed(1)} ★ · {reviews.reviewCount} review
          {reviews.reviewCount === 1 ? "" : "s"}
        </Badge>
      ) : null}

      <Card>
        <SectionTitle>About</SectionTitle>
        <Label>{company.description || "No company description yet."}</Label>
      </Card>

      <Card>
        <SectionTitle>Reviews</SectionTitle>
        {!reviews || reviews.reviewCount === 0 ? (
          <EmptyState message="No reviews yet." />
        ) : (
          reviews.reviews.map((review) => (
            <View key={review.id} style={{ gap: 4 }}>
              <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
                <Label style={{ fontWeight: "600" }}>{review.title || "Anonymous review"}</Label>
                <Label>{review.rating}/5 ★</Label>
              </View>
              <Label>{review.body}</Label>
            </View>
          ))
        )}
      </Card>

      {isSeeker && !alreadyReviewed ? (
        <Card>
          <SectionTitle>Write a review</SectionTitle>
          <TextField label="Rating (1-5)" value={rating} onChangeText={setRating} />
          <TextField label="Title (optional)" value={title} onChangeText={setTitle} />
          <TextField label="Your review" value={body} onChangeText={setBody} multiline />
          <Button label="Submit review" onPress={() => void submit()} loading={submitting} />
        </Card>
      ) : isSeeker && alreadyReviewed ? (
        <Card>
          <Label>You have already reviewed this company.</Label>
          {editing ? (
            <>
              <TextField label="Rating (1-5)" value={rating} onChangeText={setRating} />
              <TextField label="Title (optional)" value={title} onChangeText={setTitle} />
              <TextField label="Your review" value={body} onChangeText={setBody} multiline />
              <Button
                label="Save changes"
                loading={submitting}
                onPress={async () => {
                  if (!accessToken || !id) return;
                  if (!body.trim()) {
                    Alert.alert("Missing review", "Write a short review before submitting.");
                    return;
                  }
                  setSubmitting(true);
                  try {
                    await updateMyCompanyReview(
                      id,
                      { rating: Number(rating), title: title.trim(), body: body.trim() },
                      accessToken,
                    );
                    setEditing(false);
                    setReviews(await listCompanyReviews(id, accessToken));
                  } catch (cause) {
                    Alert.alert("Could not update review", errorMessage(cause));
                  } finally {
                    setSubmitting(false);
                  }
                }}
              />
              <Button label="Cancel" variant="secondary" onPress={() => setEditing(false)} />
            </>
          ) : (
            <>
              <Button
                label="Edit my review"
                variant="secondary"
                onPress={() => {
                  if (!myReview) return;
                  setRating(String(myReview.rating));
                  setTitle(myReview.title ?? "");
                  setBody(myReview.body);
                  setEditing(true);
                }}
              />
              <Button
                label="Delete my review"
                variant="secondary"
                onPress={async () => {
                  if (!accessToken || !id) return;
                  try {
                    await deleteMyCompanyReview(id, accessToken);
                    setEditing(false);
                    setReviews(await listCompanyReviews(id, accessToken));
                  } catch (cause) {
                    Alert.alert("Could not delete review", errorMessage(cause));
                  }
                }}
              />
            </>
          )}
        </Card>
      ) : null}
    </Screen>
  );
}
