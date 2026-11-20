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
    },
    Profile: {
      links: (parent) => toProfileLinks(parent as ProfileResponse),
    },
  };
}
