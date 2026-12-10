import { z } from "zod";

export const idSchema = z.string().uuid("A valid UUID is required");

export const jobFiltersSchema = z
  .object({
    query: z.string().trim().max(120).optional(),
    location: z.string().trim().max(120).optional(),
    workMode: z.enum(["ONSITE", "REMOTE", "HYBRID"]).optional(),
    employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"]).optional(),
    experienceLevel: z.enum(["ENTRY", "JUNIOR", "MID", "SENIOR", "LEAD"]).optional(),
    minSalary: z.number().int().min(0).optional(),
    maxSalary: z.number().int().min(0).optional(),
    skills: z.array(z.string().trim().min(1).max(60)).max(20).optional(),
    companyId: idSchema.optional(),
    page: z.number().int().min(0).default(0),
    size: z.number().int().min(1).max(50).default(12),
  })
  .strict()
  .refine(
    (value) =>
      value.minSalary === undefined ||
      value.maxSalary === undefined ||
      value.minSalary <= value.maxSalary,
    { message: "minSalary cannot be greater than maxSalary", path: ["minSalary"] },
  );

export const profileLinkInputSchema = z.object({
  key: z.string().trim().min(1).max(80),
  value: z.string().trim().max(500),
});

export const profileInputSchema = z
  .object({
    headline: z.string().trim().max(160).nullable(),
    summary: z.string().trim().max(4000).nullable(),
    location: z.string().trim().max(160).nullable(),
    yearsExperience: z.number().int().min(0).max(60),
    desiredSalaryMin: z.number().min(0).nullable(),
    desiredSalaryMax: z.number().min(0).nullable(),
    skills: z.array(z.string().trim().min(1).max(60)).max(50),
    links: z.array(profileLinkInputSchema).max(30),
  })
  .strict();

export const applyToJobInputSchema = z
  .object({
    jobId: idSchema,
    seekerId: idSchema,
    resumeUrl: z.string().trim().url("A valid resume URL is required"),
    coverLetter: z.string().trim().min(1).max(2000),
  })
  .strict();

export const noteInputSchema = z
  .object({
    authorId: idSchema,
    authorRole: z.enum(["JOB_SEEKER", "RECRUITER", "ADMIN"]),
    note: z.string().trim().min(1).max(1000),
  })
  .strict();

export const interviewInputSchema = z
  .object({
    applicationId: idSchema,
    scheduledAt: z.string().trim().min(1),
    durationMinutes: z.number().int().min(15).max(240),
    mode: z.enum(["ONLINE", "PHONE", "ONSITE"]),
    locationOrLink: z.string().trim().min(1).max(500),
    notes: z.string().trim().max(1000).optional(),
  })
  .strict();

export const jobStatusSchema = z.enum(["DRAFT", "PUBLISHED", "CLOSED", "REPORTED"]);

export const jobPostingInputSchema = z
  .object({
    companyId: idSchema,
    recruiterId: idSchema,
    title: z.string().trim().min(1).max(160),
    description: z.string().trim().min(1).max(8000),
    location: z.string().trim().min(1).max(160),
    workMode: z.enum(["ONSITE", "REMOTE", "HYBRID"]),
    employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"]),
    experienceLevel: z.enum(["ENTRY", "JUNIOR", "MID", "SENIOR", "LEAD"]),
    salaryMin: z.number().min(0),
    salaryMax: z.number().min(0),
    status: jobStatusSchema,
    closesAt: z.string().trim().min(1).optional(),
    skills: z.array(z.string().trim().min(1).max(60)).max(30),
  })
  .strict()
  .refine((value) => value.salaryMax >= value.salaryMin, {
    message: "salaryMax must be greater than or equal to salaryMin",
    path: ["salaryMax"],
  });

export const applicationStatusSchema = z.enum([
  "APPLIED",
  "ASSESSMENT",
  "INTERVIEW",
  "SELECTED",
  "REJECTED",
]);

export const interviewStatusSchema = z.enum(["SCHEDULED", "COMPLETED", "CANCELLED"]);
