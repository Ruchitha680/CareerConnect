import { z } from "zod";

export const profilePatchSchema = z
  .object({
    headline: z.string().trim().max(160).nullable(),
    summary: z.string().trim().max(4000).nullable(),
    location: z.string().trim().max(160).nullable(),
    yearsExperience: z.number().int().min(0).max(60),
    desiredSalaryMin: z.number().min(0).nullable(),
    desiredSalaryMax: z.number().min(0).nullable(),
    skills: z.array(z.string().trim().min(1).max(60)).max(50),
    links: z.record(z.string(), z.string().trim().max(500)).default({}),
  })
  .strict()
  .refine(
    (value) =>
      value.desiredSalaryMin === null ||
      value.desiredSalaryMax === null ||
      value.desiredSalaryMin <= value.desiredSalaryMax,
    {
      message: "desiredSalaryMin cannot be greater than desiredSalaryMax",
      path: ["desiredSalaryMin"],
    },
  );

export type ProfilePatchInput = z.infer<typeof profilePatchSchema>;
