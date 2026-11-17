// MongoDB setup for AI history. Run with mongosh against the local server.
// getSiblingDB lets this script work regardless of the connection database.

const ai = db.getSiblingDB("careerconnect_ai");

function ensureCollection(name, validator) {
  if (ai.getCollectionNames().includes(name)) {
    print(`Skip ${name} (already exists).`);
    return;
  }
  ai.createCollection(name, validator ? { validator } : {});
  print(`Created ${name}.`);
}

ensureCollection("resume_analyses", {
  $jsonSchema: {
    bsonType: "object",
    required: ["userId", "fileName", "score", "scoreBreakdown", "createdAt"],
    properties: {
      userId: { bsonType: "string" },
      fileName: { bsonType: "string" },
      targetJobId: { bsonType: ["string", "null"] },
      extractedSkills: { bsonType: "array" },
      missingSkills: { bsonType: "array" },
      score: { bsonType: ["double", "int"], minimum: 0, maximum: 100 },
      scoreBreakdown: { bsonType: "array" },
      provider: { bsonType: "string" },
      createdAt: { bsonType: "date" },
    },
  },
});

ensureCollection("interview_sessions", {
  $jsonSchema: {
    bsonType: "object",
    required: ["userId", "category", "questions", "answers", "createdAt"],
    properties: {
      userId: { bsonType: "string" },
      category: { bsonType: "string" },
      targetJobId: { bsonType: ["string", "null"] },
      questions: { bsonType: "array" },
      answers: { bsonType: "array" },
      status: { bsonType: "string" },
      createdAt: { bsonType: "date" },
    },
  },
});

ensureCollection("prep_contents", {
  $jsonSchema: {
    bsonType: "object",
    required: ["cacheKey", "tech", "level", "questions", "createdAt"],
    properties: {
      cacheKey: { bsonType: "string" },
      tech: { bsonType: "string" },
      level: { bsonType: "string" },
      questions: { bsonType: "array" },
      provider: { bsonType: "string" },
      createdAt: { bsonType: "date" },
    },
  },
});

ai.resume_analyses.createIndex({ userId: 1, createdAt: -1 });
ai.resume_analyses.createIndex({ targetJobId: 1 });
ai.resume_analyses.createIndex({ userId: 1, fileName: 1, createdAt: 1 }, { unique: true });

ai.interview_sessions.createIndex({ userId: 1, createdAt: -1 });
ai.interview_sessions.createIndex({ category: 1 });
ai.interview_sessions.createIndex({ userId: 1, category: 1, createdAt: 1 }, { unique: true });

ai.prep_contents.createIndex({ cacheKey: 1 }, { unique: true });
ai.prep_contents.createIndex({ tech: 1, level: 1 });

print("MongoDB setup finished.");
