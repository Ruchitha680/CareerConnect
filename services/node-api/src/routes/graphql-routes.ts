import { Router } from "express";
import { buildSchema, defaultFieldResolver, graphql, type GraphQLResolveInfo } from "graphql";
import { BadRequestError } from "../errors/app-error";
import { requireIdentity } from "../middleware/require-identity";
import type { ProfileRepository } from "../repositories/profile-repository";
import type { JavaService } from "../services/java-service";
import type { NotificationService } from "../services/notification-service";
import type { TokenService } from "../security/token-service";
import type { GraphQLContext } from "../graphql/context";
import { formatGraphQLError } from "../graphql/errors";
import { createResolvers } from "../graphql/resolvers";
import { typeDefs } from "../graphql/schema";
import { asyncHandler } from "../utils/async-handler";

const schema = buildSchema(typeDefs);

export interface GraphQLRouteDependencies {
  profileRepository: ProfileRepository;
  javaService: JavaService;
  tokenService: TokenService;
  notificationService: NotificationService;
}

export function graphqlRoutes(dependencies: GraphQLRouteDependencies): Router {
  const router = Router();
  const resolvers = createResolvers(dependencies);

  router.use(requireIdentity(dependencies.tokenService));

  const handler = asyncHandler(async (req, res) => {
    const query = req.method === "GET" ? req.query.query : req.body?.query;

    if (req.method === "GET" && typeof query !== "string") {
      res.json({
        service: "CareerConnect GraphQL BFF",
        endpoint: "/graphql",
        methods: ["GET", "POST"],
      });
      return;
    }

    if (typeof query !== "string" || query.trim() === "") {
      throw new BadRequestError("A GraphQL query is required");
    }

    const token = req.header("authorization")?.slice(7).trim() ?? "";
    const contextValue: GraphQLContext = {
      identity: req.identity!,
      token,
      requestId: req.requestId,
    };

    const result = await graphql({
      schema,
      source: query,
      rootValue: {},
      contextValue,
      variableValues: req.body?.variables,
      operationName:
        typeof req.body?.operationName === "string" ? req.body.operationName : undefined,
      fieldResolver: (source, args, context, info: GraphQLResolveInfo) => {
        const typeResolvers = resolvers[info.parentType.name];
        const resolver = typeResolvers?.[info.fieldName];
        if (typeof resolver === "function") {
          return resolver(source, args, context as GraphQLContext);
        }
        return defaultFieldResolver(source, args, context, info);
      },
    });

    const errors = result.errors?.map((error) => formatGraphQLError(error, req.requestId));
    const response: Record<string, unknown> = {};
    if (result.data !== undefined) {
      response.data = result.data;
    }
    if (errors) {
      response.errors = errors;
    }

    const status = errors?.some(
      (error) => Number((error.extensions as Record<string, unknown> | undefined)?.status) >= 500,
    )
      ? 500
      : 200;
    res.status(status).json(response);
  });

  router.get("/", handler);
  router.post("/", handler);

  return router;
}
