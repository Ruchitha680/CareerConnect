import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { Company, CompanyReview, CompanyReviews } from "../../src/types/jobs";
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
  useColors,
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
import { formatDate } from "../../src/lib/format";
import { FONT_FAMILY } from "../../src/theme/typography";

const RATINGS = [1, 2, 3, 4, 5];

function starString(rating: number): string {
  return `${"★".repeat(rating)}${"☆".repeat(Math.max(0, 5 - rating))}`;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function CompanyAvatar({ company }: { company: Company }) {
  const { styles } = useThemeStyles();
  if (company.logoUrl) {
    return (
      <Image
        source={{ uri: company.logoUrl }}
        style={styles.logo}
        accessibilityLabel={`${company.name} logo`}
      />
    );
  }
  return (
    <View style={styles.avatar}>
      <Text style={styles.avatarText}>{initials(company.name)}</Text>
    </View>
  );
}

function StarDisplay({ rating }: { rating: number }) {
  const { colors, styles } = useThemeStyles();
  return (
    <Text
      style={[styles.stars, { color: colors.star }]}
      accessibilityLabel={`${rating} out of 5 stars`}
    >
      {starString(rating)}
    </Text>
  );
}

function StarPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const { colors, styles } = useThemeStyles();
  const selected = Number(value) || 0;
  return (
    <View style={styles.pickerRow}>
      {RATINGS.map((star) => (
        <Pressable
          key={star}
          accessibilityRole="button"
          accessibilityLabel={`${star} ${star === 1 ? "star" : "stars"}`}
          accessibilityState={{ selected: star === selected }}
          onPress={() => onChange(String(star))}
          style={styles.starButton}
        >
          <Text
            style={[styles.pickerStar, { color: star <= selected ? colors.star : colors.border }]}
          >
            ★
          </Text>
        </Pressable>
      ))}
      <Label style={styles.pickerLabel}>{selected}/5</Label>
    </View>
  );
}

function ReviewCard({ review, isMine }: { review: CompanyReview; isMine: boolean }) {
  const { styles } = useThemeStyles();
  return (
    <View style={styles.reviewCard}>
      <View style={styles.reviewHeader}>
        <View style={styles.reviewHeading}>
          <Label style={styles.reviewTitle}>{review.title || "Anonymous review"}</Label>
          {isMine ? <Badge tone="warning">Your review</Badge> : null}
        </View>
        <StarDisplay rating={review.rating} />
      </View>
      {review.createdAt ? <Label>{formatDate(review.createdAt)}</Label> : null}
      <Label style={styles.reviewBody}>{review.body}</Label>
    </View>
  );
}

interface ReviewFormProps {
  mode: "create" | "edit";
  rating: string;
  onRatingChange: (value: string) => void;
  title: string;
  onTitleChange: (value: string) => void;
  body: string;
  onBodyChange: (value: string) => void;
  submitting: boolean;
  onSubmit: () => void;
  onCancel?: () => void;
}

function ReviewForm({
  mode,
  rating,
  onRatingChange,
  title,
  onTitleChange,
  body,
  onBodyChange,
  submitting,
  onSubmit,
  onCancel,
}: ReviewFormProps) {
  return (
    <Card>
      <SectionTitle>{mode === "create" ? "Write a review" : "Edit your review"}</SectionTitle>
      <Label>Rating</Label>
      <StarPicker value={rating} onChange={onRatingChange} />
      <TextField label="Title (optional)" value={title} onChangeText={onTitleChange} />
      <TextField label="Your review" value={body} onChangeText={onBodyChange} multiline />
      <Button
        label={
          submitting
            ? mode === "create"
              ? "Submitting…"
              : "Saving…"
            : mode === "create"
              ? "Submit review"
              : "Save changes"
        }
        onPress={onSubmit}
        loading={submitting}
      />
      {onCancel ? <Button label="Cancel" variant="secondary" onPress={onCancel} /> : null}
    </Card>
  );
}

function useThemeStyles() {
  const colors = useColors();
  const styles = useMemo(() => StyleSheet.create(localStyles(colors)), [colors]);
  return { colors, styles };
}

function localStyles(colors: ReturnType<typeof useColors>) {
  return StyleSheet.create({
    logo: {
      width: 64,
      height: 64,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    avatar: {
      width: 64,
      height: 64,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.avatar,
    },
    avatarText: {
      fontFamily: FONT_FAMILY,
      fontSize: 24,
      fontWeight: "700",
      color: colors.avatarText,
    },
    headerRow: { flexDirection: "row", alignItems: "center", gap: 14 },
    headerDetails: { flex: 1, gap: 4 },
    badgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 6 },
    stars: { fontSize: 16, fontWeight: "700", letterSpacing: 1 },
    pickerRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    starButton: { paddingVertical: 4, paddingHorizontal: 2 },
    pickerStar: { fontSize: 28, lineHeight: 32 },
    pickerLabel: { marginLeft: 8 },
    reviewCard: {
      backgroundColor: colors.subtleSurface,
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 12,
      padding: 12,
      gap: 6,
    },
    reviewHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: 8,
    },
    reviewHeading: { flex: 1, gap: 6 },
    reviewTitle: { fontSize: 14, fontWeight: "700", color: colors.text },
    reviewBody: { fontSize: 13, fontWeight: "400", color: colors.text },
    actionRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  });
}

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
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const { styles } = useThemeStyles();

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

  const myReview = reviews?.reviews.find((r) => r.seekerId === user?.id) ?? null;

  async function submitReview() {
    if (!accessToken || !user || !id) {
      return;
    }
    if (!body.trim()) {
      Alert.alert("Missing review", "Write a short review before submitting.");
      return;
    }
    setSubmitting(true);
    try {
      const input = { rating: Number(rating), title: title.trim(), body: body.trim() };
      if (editing && myReview) {
        await updateMyCompanyReview(id, input, accessToken);
        setEditing(false);
        Alert.alert("Review updated", "Your changes have been saved.");
      } else {
        await createCompanyReview(id, input, accessToken);
        setTitle("");
        setBody("");
        setRating("5");
        Alert.alert("Review submitted", "Thanks for sharing your experience.");
      }
      setReviews(await listCompanyReviews(id, accessToken));
    } catch (cause) {
      Alert.alert(
        editing ? "Could not update review" : "Could not submit review",
        errorMessage(cause),
      );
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
  const alreadyReviewed = Boolean(myReview);

  return (
    <Screen>
      <Card>
        <View style={styles.headerRow}>
          <CompanyAvatar company={company} />
          <View style={styles.headerDetails}>
            <Title>{company.name}</Title>
            {company.website ? <Label>{company.website}</Label> : null}
            <View style={styles.badgeRow}>
              {reviews && reviews.reviewCount > 0 ? (
                <Badge tone="warning">
                  {`${reviews.averageRating.toFixed(1)} ★ · ${reviews.reviewCount} review${reviews.reviewCount === 1 ? "" : "s"}`}
                </Badge>
              ) : (
                <Badge>New on CareerConnect</Badge>
              )}
            </View>
          </View>
        </View>
      </Card>

      <Card>
        <SectionTitle>About</SectionTitle>
        <Label>{company.description || "No company description yet."}</Label>
      </Card>

      <Card>
        <SectionTitle>Reviews</SectionTitle>
        {!reviews || reviews.reviewCount === 0 ? (
          <EmptyState message="No reviews yet. Be the first to share your experience." />
        ) : (
          reviews.reviews.map((review) => (
            <ReviewCard key={review.id} review={review} isMine={review.seekerId === user?.id} />
          ))
        )}
      </Card>

      {isSeeker && !alreadyReviewed ? (
        <ReviewForm
          mode="create"
          rating={rating}
          onRatingChange={setRating}
          title={title}
          onTitleChange={setTitle}
          body={body}
          onBodyChange={setBody}
          submitting={submitting}
          onSubmit={() => void submitReview()}
        />
      ) : isSeeker && alreadyReviewed ? (
        editing ? (
          <ReviewForm
            mode="edit"
            rating={rating}
            onRatingChange={setRating}
            title={title}
            onTitleChange={setTitle}
            body={body}
            onBodyChange={setBody}
            submitting={submitting}
            onSubmit={() => void submitReview()}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <Card>
            <Label>You have already reviewed this company.</Label>
            <View style={styles.actionRow}>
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
                label={deleting ? "Deleting…" : "Delete my review"}
                variant="secondary"
                loading={deleting}
                onPress={async () => {
                  if (!accessToken || !id) return;
                  setDeleting(true);
                  try {
                    await deleteMyCompanyReview(id, accessToken);
                    setEditing(false);
                    setReviews(await listCompanyReviews(id, accessToken));
                  } catch (cause) {
                    Alert.alert("Could not delete review", errorMessage(cause));
                  } finally {
                    setDeleting(false);
                  }
                }}
              />
            </View>
          </Card>
        )
      ) : null}
    </Screen>
  );
}
