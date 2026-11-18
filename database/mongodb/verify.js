// Verifies that the AI database has the expected collections, indexes and demo data.

const ai = db.getSiblingDB("careerconnect_ai");

function check(condition, message) {
  if (!condition) throw new Error(`FAIL  ${message}`);
  print(`PASS  ${message}`);
}

const expectedCollections = ["resume_analyses", "interview_sessions", "prep_contents"];
const names = ai.getCollectionNames();

for (const name of expectedCollections) {
  check(names.includes(name), `collection ${name} exists`);
}

const expectedIndexes = [
  ["resume_analyses", "userId_1_createdAt_-1"],
  ["resume_analyses", "userId_1_fileName_1_createdAt_1"],
  ["interview_sessions", "userId_1_createdAt_-1"],
  ["prep_contents", "cacheKey_1"],
];

for (const [collection, index] of expectedIndexes) {
  const found = ai
    .getCollection(collection)
    .getIndexes()
    .some((item) => item.name === index);
  check(found, `index ${index} exists on ${collection}`);
}

const analyses = ai.resume_analyses.countDocuments({});
const sessions = ai.interview_sessions.countDocuments({});
const contents = ai.prep_contents.countDocuments({});
check(analyses >= 1, "resume analysis demo document exists");
check(sessions >= 1, "interview session demo document exists");
check(contents >= 1, "preparation content demo document exists");

const validator = ai.getCollectionInfos({ name: "resume_analyses" })[0]?.options?.validator;
check(validator && validator.$jsonSchema, "resume_analyses has a schema validator");

const recent = ai.resume_analyses
  .find({ userId: "10000000-0000-4000-8000-000000000001" })
  .sort({ createdAt: -1 })
  .limit(5)
  .toArray();
check(recent.length >= 1, "history query by user and newest first works");

print(
  `MongoDB verification passed (${analyses} analyses, ${sessions} sessions, ${contents} prep documents).`,
);
