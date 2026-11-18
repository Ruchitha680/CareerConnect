// Demo AI history for local development. Safe to run more than once.

const ai = db.getSiblingDB("careerconnect_ai");
const seekerId = "10000000-0000-4000-8000-000000000001";
const targetJobId = "30000000-0000-4000-8000-000000000001";

ai.resume_analyses.updateOne(
  { userId: seekerId, fileName: "demo-resume.pdf" },
  {
    $setOnInsert: {
      userId: seekerId,
      fileName: "demo-resume.pdf",
      objectKey: "resumes/demo-resume.pdf",
      targetJobId: targetJobId,
      extractedSkills: ["Java", "Spring Boot", "SQL", "REST APIs"],
      experienceSummary: "3 years building backend services with Java and Spring Boot.",
      score: 78,
      scoreBreakdown: [
        { section: "Skills", score: 30, maximum: 40, reason: "4 of 6 target skills found." },
        { section: "Experience", score: 24, maximum: 30, reason: "Relevant backend experience." },
        { section: "Education", score: 12, maximum: 15, reason: "Degree listed." },
        { section: "Format", score: 12, maximum: 15, reason: "Clear section headings." },
      ],
      missingSkills: ["Hibernate", "PostgreSQL"],
      suggestions: ["Add Hibernate to the skills section.", "Mention PostgreSQL experience."],
      provider: "offline",
      createdAt: new Date(),
    },
  },
  { upsert: true },
);

ai.interview_sessions.updateOne(
  { userId: seekerId, category: "JAVA" },
  {
    $setOnInsert: {
      userId: seekerId,
      category: "JAVA",
      targetJobId: targetJobId,
      questions: [
        {
          id: "q1",
          prompt: "What is the difference between an interface and an abstract class?",
          sampleAnswer:
            "An interface defines a contract; an abstract class can also hold shared state.",
        },
        {
          id: "q2",
          prompt: "How does dependency injection help testing?",
          sampleAnswer:
            "Dependencies can be replaced with mocks, so units are tested in isolation.",
        },
      ],
      answers: [
        {
          questionId: "q1",
          answer: "An interface is a contract and a class can implement several of them.",
          score: 8,
          feedback: "Good. Add that abstract classes support inheritance of state.",
        },
      ],
      status: "IN_PROGRESS",
      createdAt: new Date(),
    },
  },
  { upsert: true },
);

ai.prep_contents.updateOne(
  { cacheKey: "SPRING_BOOT-INTERMEDIATE" },
  {
    $setOnInsert: {
      cacheKey: "SPRING_BOOT-INTERMEDIATE",
      tech: "SPRING_BOOT",
      level: "INTERMEDIATE",
      questions: [
        "What is inversion of control in Spring?",
        "How do you validate a request body in Spring MVC?",
        "When would you use @Transactional?",
      ],
      provider: "offline",
      createdAt: new Date(),
    },
  },
  { upsert: true },
);

print("MongoDB seed finished.");
