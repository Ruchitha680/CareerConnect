import { ForbiddenError } from "../errors/app-error";
import type { ProfileResponse } from "../models/profile";
import type { ProfileRepository } from "../repositories/profile-repository";
import type { JavaService } from "../services/java-service";
import { ProfileService } from "../services/profile-service";
import { profilePatchSchema } from "../validators/profile";
import type { GraphQLContext } from "./context";
import {
  applicationStatusSchema,
  applyToJobInputSchema,
  idSchema,
  interviewInputSchema,
  interviewStatusSchema,
  jobFiltersSchema,
  jobPostingInputSchema,
  jobStatusSchema,
  noteInputSchema,
  profileInputSchema,
} from "./validators";

type ResolverArgs = Record<string, unknown>;
type Resolver = (
  parent: unknown,
  args: ResolverArgs,
  context: GraphQLContext,
) => unknown | Promise<unknown>;

export interface ResolverDependencies {
  profileRepository: ProfileRepository;
  javaService: JavaService;
}

function hasRole(context: GraphQLContext, role: "JOB_SEEKER" | "RECRUITER" | "ADMIN"): boolean {
  return context.identity.roles.includes(role);
}

function requireSeekerOrAdmin(context: GraphQLContext): void {
  if (!hasRole(context, "JOB_SEEKER") && !hasRole(context, "ADMIN")) {
    throw new ForbiddenError("Only job seekers can change saved jobs or applications");
  }
}

function requireManager(context: GraphQLContext): void {
  if (!hasRole(context, "RECRUITER") && !hasRole(context, "ADMIN")) {
    throw new ForbiddenError("Only recruiters and admins can manage statuses or interviews");
  }
}

function requireRecruiter(context: GraphQLContext): void {
  if (!hasRole(context, "RECRUITER") && !hasRole(context, "ADMIN")) {
    throw new ForbiddenError("Only recruiters and admins can access recruiting workspaces");
  }
}

function requireAdmin(context: GraphQLContext): void {
  if (!hasRole(context, "ADMIN")) {
    throw new ForbiddenError("Only admins can moderate jobs or view platform analytics");
  }
}

function optionalId(value: unknown): string | undefined {
  return value === undefined || value === null ? undefined : idSchema.parse(value);
}

function assertSelfOrAdmin(userId: string, context: GraphQLContext): void {
  if (context.identity.userId !== userId && !hasRole(context, "ADMIN")) {
    throw new ForbiddenError("You can only change your own records");
  }
}

function toProfileLinks(profile: ProfileResponse) {
  return Object.entries(profile.links).map(([key, value]) => ({ key, value }));
}

export function createResolvers(
  dependencies: ResolverDependencies,
): Record<string, Record<string, Resolver>> {
  const profileService = new ProfileService(dependencies.profileRepository);
  const { javaService } = dependencies;

  return {
    Query: {
      me: (_parent, _args, context) =>
        profileService.get(context.identity.userId, context.identity),
      dashboard: async (_parent, _args, context) => {
        const profile = await profileService.get(context.identity.userId, context.identity);
        const [savedJobs, applications, interviews, jobs] = await Promise.all([
          javaService.getSavedJobs(context.identity.userId, context.token),
          javaService.getApplications(context.identity.userId, context.token),
          javaService.getInterviews(context.identity.userId, context.token),
          javaService.getJobs({ size: 6 }, context.token),
        ]);
        return {
          profile,
          savedJobs,
          applications,
          interviews,
          recommendedJobs: jobs.content,
        };
      },
      jobs: (_parent, args, context) => {
        const filters = jobFiltersSchema.parse(args.filters ?? {});
        return javaService.getJobs(filters, context.token);
      },
      job: (_parent, args, context) => javaService.getJob(idSchema.parse(args.id), context.token),
      savedJobs: (_parent, _args, context) =>
        javaService.getSavedJobs(context.identity.userId, context.token),
      applications: (_parent, _args, context) =>
        javaService.getApplications(context.identity.userId, context.token),
      interviews: (_parent, _args, context) =>
        javaService.getInterviews(context.identity.userId, context.token),
      recruiterWorkspace: (_parent, args, context) => {
        requireRecruiter(context);
        return javaService.getRecruiterWorkspace(idSchema.parse(args.recruiterId), context.token);
      },
      recruiterPostings: (_parent, args, context) => {
        requireRecruiter(context);
        const status =
          args.status === undefined || args.status === null
            ? undefined
            : jobStatusSchema.parse(args.status);
        return javaService.getRecruiterPostings(
          idSchema.parse(args.recruiterId),
          status,
          context.token,
        );
      },
      applicants: (_parent, args, context) => {
        requireRecruiter(context);
        const status =
          args.status === undefined || args.status === null
            ? undefined
            : applicationStatusSchema.parse(args.status);
        return javaService.getApplicants(
          idSchema.parse(args.recruiterId),
          optionalId(args.jobId),
          status,
          context.token,
        );
      },
      resumeAccess: (_parent, args, context) => {
        requireRecruiter(context);
        return javaService.getResumeAccess(idSchema.parse(args.applicationId), context.token);
      },
      recruiterInterviews: (_parent, args, context) => {
        requireRecruiter(context);
        return javaService.getRecruiterInterviews(idSchema.parse(args.recruiterId), context.token);
      },
      adminAnalytics: (_parent, _args, context) => {
        requireAdmin(context);
        return javaService.getAdminAnalytics(context.token);
      },
      moderatedJobs: (_parent, args, context) => {
        requireAdmin(context);
        const status =
          args.status === undefined || args.status === null
            ? undefined
            : jobStatusSchema.parse(args.status);
        return javaService.getModeratedJobs(status, context.token);
      },
    },
    Mutation: {
      updateMyProfile: (_parent, args, context) => {
        const input = profileInputSchema.parse(args.input);
        const patch = profilePatchSchema.parse({
          headline: input.headline,
          summary: input.summary,
          location: input.location,
          yearsExperience: input.yearsExperience,
          desiredSalaryMin: input.desiredSalaryMin,
          desiredSalaryMax: input.desiredSalaryMax,
          skills: input.skills,
          links: Object.fromEntries(input.links.map((link) => [link.key, link.value])),
        });
        return profileService.replace(context.identity.userId, patch, context.identity);
      },
      saveJob: async (_parent, args, context) => {
        requireSeekerOrAdmin(context);
        await javaService.saveJob(idSchema.parse(args.id), context.identity.userId, context.token);
        return true;
      },
      unsaveJob: async (_parent, args, context) => {
        requireSeekerOrAdmin(context);
        await javaService.unsaveJob(
          idSchema.parse(args.id),
          context.identity.userId,
          context.token,
        );
        return true;
      },
      applyToJob: (_parent, args, context) => {
        const input = applyToJobInputSchema.parse(args.input);
        assertSelfOrAdmin(input.seekerId, context);
        return javaService.applyToJob(input, context.token);
      },
      updateApplicationStatus: (_parent, args, context) => {
        requireManager(context);
        const id = idSchema.parse(args.id);
        const status = applicationStatusSchema.parse(args.status);
        return javaService.updateApplicationStatus(id, status, context.token);
      },
      addApplicationNote: (_parent, args, context) => {
        const id = idSchema.parse(args.id);
        const input = noteInputSchema.parse(args.input);
        assertSelfOrAdmin(input.authorId, context);
        return javaService.addNote(id, input, context.token);
      },
      scheduleInterview: (_parent, args, context) => {
        requireManager(context);
        const input = interviewInputSchema.parse(args.input);
        return javaService.scheduleInterview(input, context.token);
      },
      updateInterviewStatus: (_parent, args, context) => {
        requireManager(context);
        const id = idSchema.parse(args.id);
        const status = interviewStatusSchema.parse(args.status);
        return javaService.updateInterviewStatus(id, status, context.token);
      },
      createJobPosting: (_parent, args, context) => {
        requireRecruiter(context);
        const input = jobPostingInputSchema.parse(args.input);
        return javaService.createJobPosting(input, context.token);
      },
      setJobPostingStatus: (_parent, args, context) => {
        requireRecruiter(context);
        const id = idSchema.parse(args.id);
        const status = jobStatusSchema.parse(args.status);
        return javaService.setJobPostingStatus(id, status, context.token);
      },
      updateApplicantStatus: (_parent, args, context) => {
        requireRecruiter(context);
        const id = idSchema.parse(args.id);
        const status = applicationStatusSchema.parse(args.status);
        return javaService.updateRecruiterApplicationStatus(id, status, context.token);
      },
      scheduleRecruiterInterview: (_parent, args, context) => {
        requireRecruiter(context);
        const input = interviewInputSchema.parse(args.input);
        return javaService.scheduleRecruiterInterview(input, context.token);
      },
      updateRecruiterInterviewStatus: (_parent, args, context) => {
        requireRecruiter(context);
        const id = idSchema.parse(args.id);
        const status = interviewStatusSchema.parse(args.status);
        return javaService.updateRecruiterInterviewStatus(id, status, context.token);
      },
      moderateJob: (_parent, args, context) => {
        requireAdmin(context);
        const id = idSchema.parse(args.id);
        const status = jobStatusSchema.parse(args.status);
        return javaService.moderateJob(id, status, context.token);
      },
    },
    Profile: {
      links: (parent) => toProfileLinks(parent as ProfileResponse),
    },
    AdminAnalytics: {
      applicationsByStatus: (parent) => {
        const counts = (parent as { applicationsByStatus?: Record<string, number> })
          .applicationsByStatus;
        return Object.entries(counts ?? {}).map(([key, count]) => ({ key, count }));
      },
    },
  };
}
