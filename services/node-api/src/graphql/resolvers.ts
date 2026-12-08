import { BadRequestError, ForbiddenError } from "../errors/app-error";
import type { ProfileResponse } from "../models/profile";
import type { ProfileRepository } from "../repositories/profile-repository";
import type { JavaService } from "../services/java-service";
import type { NotificationService } from "../services/notification-service";
import { ProfileService } from "../services/profile-service";
import { notificationListQuerySchema, registerDeviceTokenSchema } from "../validators/notification";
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
  notificationService: NotificationService;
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

async function bestEffort(task: Promise<unknown>): Promise<void> {
  try {
    await task;
  } catch {
    return;
  }
}

function parseMetadata(value: unknown): Record<string, unknown> {
  if (value === undefined || value === null) {
    return {};
  }
  if (typeof value !== "string") {
    throw new BadRequestError("metadata must be a JSON string");
  }
  try {
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      throw new Error("invalid metadata");
    }
    return parsed as Record<string, unknown>;
  } catch {
    throw new BadRequestError("metadata must be a JSON object");
  }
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
  const { javaService, notificationService } = dependencies;

  return {
    Query: {
      me: (_parent, _args, context) =>
        profileService.get(context.identity.userId, context.identity),
      dashboard: async (_parent, _args, context) => {
        const profile = await profileService.get(context.identity.userId, context.identity);
        const [savedJobs, applications, interviews, recommendedJobs] = await Promise.all([
          javaService.getSavedJobs(context.identity.userId, context.token),
          javaService.getApplications(context.identity.userId, context.token),
          javaService.getInterviews(context.identity.userId, context.token),
          javaService.getRecommendedJobs(profile.skills, context.token, 6),
        ]);
        return {
          profile,
          savedJobs,
          applications,
          interviews,
          recommendedJobs,
        };
      },
      jobs: (_parent, args, context) => {
        const filters = jobFiltersSchema.parse(args.filters ?? {});
        return javaService.getJobs(filters, context.token);
      },
      job: (_parent, args, context) => javaService.getJob(idSchema.parse(args.id), context.token),
      recommendedJobs: async (_parent, args, context) => {
        const limit = typeof args.limit === "number" ? Math.max(1, Math.min(args.limit, 20)) : 6;
        const skills =
          Array.isArray(args.skills) && args.skills.length > 0
            ? (args.skills as string[])
            : (await profileService.get(context.identity.userId, context.identity)).skills;
        return javaService.getRecommendedJobs(skills, context.token, limit);
      },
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
      notifications: (_parent, args, context) => {
        const limit = notificationListQuerySchema.parse({ limit: args.limit ?? 50 }).limit;
        return notificationService.list(context.identity.userId, limit, false);
      },
      notificationUnreadCount: (_parent, _args, context) =>
        notificationService.unreadCount(context.identity.userId),
      engagementAnalytics: (_parent, _args, context) => {
        requireAdmin(context);
        return notificationService.analytics();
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
      updateApplicationStatus: async (_parent, args, context) => {
        requireManager(context);
        const id = idSchema.parse(args.id);
        const status = applicationStatusSchema.parse(args.status);
        const application = await javaService.updateApplicationStatus(id, status, context.token);
        await bestEffort(notificationService.notifyApplicationStatus(application));
        return application;
      },
      addApplicationNote: (_parent, args, context) => {
        const id = idSchema.parse(args.id);
        const input = noteInputSchema.parse(args.input);
        assertSelfOrAdmin(input.authorId, context);
        return javaService.addNote(id, input, context.token);
      },
      scheduleInterview: async (_parent, args, context) => {
        requireManager(context);
        const input = interviewInputSchema.parse(args.input);
        const interview = await javaService.scheduleInterview(input, context.token);
        await bestEffort(notificationService.notifyInterview(interview, "scheduled"));
        return interview;
      },
      updateInterviewStatus: async (_parent, args, context) => {
        requireManager(context);
        const id = idSchema.parse(args.id);
        const status = interviewStatusSchema.parse(args.status);
        const interview = await javaService.updateInterviewStatus(id, status, context.token);
        const action = status === "CANCELLED" ? "cancelled" : "updated";
        await bestEffort(notificationService.notifyInterview(interview, action));
        return interview;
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
      updateApplicantStatus: async (_parent, args, context) => {
        requireRecruiter(context);
        const id = idSchema.parse(args.id);
        const status = applicationStatusSchema.parse(args.status);
        const application = await javaService.updateRecruiterApplicationStatus(
          id,
          status,
          context.token,
        );
        await bestEffort(notificationService.notifyApplicationStatus(application));
        return application;
      },
      scheduleRecruiterInterview: async (_parent, args, context) => {
        requireRecruiter(context);
        const input = interviewInputSchema.parse(args.input);
        const interview = await javaService.scheduleRecruiterInterview(input, context.token);
        await bestEffort(notificationService.notifyInterview(interview, "scheduled"));
        return interview;
      },
      updateRecruiterInterviewStatus: async (_parent, args, context) => {
        requireRecruiter(context);
        const id = idSchema.parse(args.id);
        const status = interviewStatusSchema.parse(args.status);
        const interview = await javaService.updateRecruiterInterviewStatus(
          id,
          status,
          context.token,
        );
        const action = status === "CANCELLED" ? "cancelled" : "updated";
        await bestEffort(notificationService.notifyInterview(interview, action));
        return interview;
      },
      moderateJob: (_parent, args, context) => {
        requireAdmin(context);
        const id = idSchema.parse(args.id);
        const status = jobStatusSchema.parse(args.status);
        return javaService.moderateJob(id, status, context.token);
      },
      markNotificationRead: async (_parent, args, context) => {
        await notificationService.markRead(context.identity.userId, idSchema.parse(args.id));
        return true;
      },
      markAllNotificationsRead: (_parent, _args, context) =>
        notificationService.markAllRead(context.identity.userId),
      registerDeviceToken: async (_parent, args, context) => {
        const input = registerDeviceTokenSchema.parse(args);
        await notificationService.registerDeviceToken(
          context.identity.userId,
          input.token,
          input.platform,
        );
        return true;
      },
      recordActivityEvent: async (_parent, args, context) => {
        await notificationService.recordEvent(
          context.identity.userId,
          String(args.eventType),
          parseMetadata(args.metadata),
        );
        return true;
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
