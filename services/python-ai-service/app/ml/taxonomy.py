from __future__ import annotations

from dataclasses import dataclass

TEXTS: tuple[tuple[str, tuple[str, ...]], ...] = (
    ("Java", ("Java",)),
    ("Spring Boot", ("Spring Boot", "Spring")),
    ("Hibernate", ("Hibernate",)),
    ("SQL", ("SQL",)),
    ("PostgreSQL", ("PostgreSQL", "Postgres")),
    ("MongoDB", ("MongoDB",)),
    ("REST APIs", ("REST API", "REST APIs", "RESTful")),
    ("Microservices", ("Microservices", "Microservice")),
    ("Docker", ("Docker",)),
    ("Kubernetes", ("Kubernetes", "K8s")),
    ("Git", ("Git",)),
    ("Python", ("Python",)),
    ("FastAPI", ("FastAPI",)),
    ("React", ("React", "React.js")),
    ("TypeScript", ("TypeScript",)),
    ("JUnit", ("JUnit",)),
)


@dataclass(frozen=True)
class QuestionTemplate:
    level: str
    prompt: str
    sample_answer: str


CATEGORIES: dict[str, tuple[QuestionTemplate, ...]] = {
    "JAVA": (
        QuestionTemplate(
            "BASIC",
            "What is the difference between an interface and an abstract class?",
            "An interface defines a contract that a class implements. An abstract class can hold state and shared code, and a class extends only one abstract class. Use an interface for a role and an abstract class for a common base.",
        ),
        QuestionTemplate(
            "INTERMEDIATE",
            "Why do immutable objects help in concurrent Java code?",
            "Immutable objects cannot change after construction, so threads cannot observe a partially updated object. Final fields and safe publication make visibility predictable and remove the need for locking when sharing them.",
        ),
        QuestionTemplate(
            "INTERMEDIATE",
            "When would you use an ArrayList instead of a LinkedList?",
            "Choose ArrayList when you read by index and append to the end because it has compact storage and fast random access. LinkedList is useful when you often insert or remove at known iterator positions.",
        ),
        QuestionTemplate(
            "ADVANCED",
            "How does the Java memory model make final fields safe?",
            "Properly constructed final fields are visible to other threads without extra synchronization. The freeze action at the end of the constructor orders writes to final fields before the reference is published, which prevents seeing default values.",
        ),
    ),
    "SPRING_BOOT": (
        QuestionTemplate(
            "BASIC",
            "What is inversion of control in Spring?",
            "Inversion of control means the framework creates objects and injects dependencies instead of a class constructing them itself. Spring's container manages bean lifecycle and wiring, which makes components easier to test and replace.",
        ),
        QuestionTemplate(
            "INTERMEDIATE",
            "How do you validate a request body in Spring MVC?",
            "Annotate the request body with Valid and put constraints such as NotBlank or Size on the DTO. When validation fails, Spring raises MethodArgumentNotValidException, which a controller advice can turn into a clear 400 response.",
        ),
        QuestionTemplate(
            "INTERMEDIATE",
            "When would you use Transactional?",
            "Use Transactional when several database writes must succeed or fail together. Put it on the service method that owns the use case, keep the transaction short, and remember that self-invocation bypasses the Spring proxy.",
        ),
        QuestionTemplate(
            "ADVANCED",
            "How do you keep a Spring Boot service observable?",
            "Expose health and metrics endpoints, attach a correlation id to every request, and log structured events without personal data. Use metrics for rates and latency, and traces to follow a request across services.",
        ),
    ),
    "SQL": (
        QuestionTemplate(
            "BASIC",
            "What is the difference between INNER JOIN and LEFT JOIN?",
            "An INNER JOIN keeps only rows that match in both tables. A LEFT JOIN keeps every row from the left table and fills unmatched right-side columns with null, which is useful when the relationship is optional.",
        ),
        QuestionTemplate(
            "INTERMEDIATE",
            "How does an index speed up a query, and what does it cost?",
            "An index stores sorted key values with row pointers so the database avoids a full table scan. The cost is extra storage and slower writes because inserts and updates must maintain the index.",
        ),
        QuestionTemplate(
            "INTERMEDIATE",
            "What does GROUP BY do and when do you use HAVING?",
            "GROUP BY groups rows so aggregates such as COUNT can produce one result per group. HAVING filters groups after aggregation, while WHERE filters rows before grouping.",
        ),
        QuestionTemplate(
            "ADVANCED",
            "How do you avoid an N plus one query problem?",
            "Load the related rows in one query with a join or a batch fetch, then map them by key in memory. Check generated SQL in tests so adding a field to a response does not silently add one query per row.",
        ),
    ),
    "PYTHON": (
        QuestionTemplate(
            "BASIC",
            "What is the difference between a list and a tuple?",
            "A list is mutable and is used for collections that change. A tuple is immutable, can be a dictionary key when its items are hashable, and signals that the value should not be modified.",
        ),
        QuestionTemplate(
            "INTERMEDIATE",
            "Why do async functions help with IO-bound work?",
            "An async function yields control while waiting for IO, so one thread can serve many waiting operations. It does not make CPU work faster; CPU-heavy jobs still need processes or native extensions.",
        ),
        QuestionTemplate(
            "INTERMEDIATE",
            "How do you keep Python dependencies reproducible?",
            "Pin direct dependency versions in a requirements file or project manifest, use a lock file for transitive versions, and install into an isolated environment so local and CI runs use the same packages.",
        ),
        QuestionTemplate(
            "ADVANCED",
            "How does Pydantic validate data at an API boundary?",
            "Pydantic models parse incoming values into declared Python types, run field and model validators, and produce structured errors. FastAPI uses those models for request bodies and generates the OpenAPI schema from them.",
        ),
    ),
    "REACT": (
        QuestionTemplate(
            "BASIC",
            "Why does React use keys when rendering a list?",
            "Keys tell React which item is which across renders so it can reuse the correct DOM nodes. Use a stable id rather than an array index when items can be reordered or removed.",
        ),
        QuestionTemplate(
            "INTERMEDIATE",
            "When should you use useEffect?",
            "Use useEffect to synchronize with something outside React, such as a subscription or a timer. Data that can be computed during render should stay in render, and effects should clean up anything they start.",
        ),
        QuestionTemplate(
            "INTERMEDIATE",
            "How do you avoid an unnecessary re-render?",
            "Keep state close to the component that needs it, memoize expensive derived values, and memoize components only when their props are stable. Measure first so the fix targets a real cost.",
        ),
        QuestionTemplate(
            "ADVANCED",
            "How do you handle a request that fails after a component unmounts?",
            "Use an AbortController for fetch and abort it in the effect cleanup, or ignore the result when a mounted flag is false. This prevents state updates on an unmounted component and avoids stale data overwriting newer data.",
        ),
    ),
    "GENERAL": (
        QuestionTemplate(
            "BASIC",
            "Tell me about a project you built and your own contribution.",
            "Start with the problem and the users, then explain the design choices you personally made. Include one constraint, one trade-off and a measurable result so the interviewer can separate your work from the team's.",
        ),
        QuestionTemplate(
            "INTERMEDIATE",
            "How do you debug a production issue you cannot reproduce locally?",
            "Collect the request id, logs, metrics and the exact input shape, then narrow the difference between environments. Form one hypothesis at a time, add targeted observability, and verify the fix with a regression test.",
        ),
        QuestionTemplate(
            "INTERMEDIATE",
            "How do you explain a technical trade-off to a non-technical stakeholder?",
            "Describe the user impact first, then the options and their cost in time, risk and maintenance. End with a recommendation and what would change your mind, rather than listing implementation details.",
        ),
        QuestionTemplate(
            "ADVANCED",
            "What would you change about a system you inherited?",
            "Identify the biggest source of incidents or slow delivery, measure it, and propose the smallest change that reduces it. Mention how you would keep the system working while migrating and how you would prove the change helped.",
        ),
    ),
}

LEVELS: tuple[str, ...] = ("BASIC", "INTERMEDIATE", "ADVANCED")
