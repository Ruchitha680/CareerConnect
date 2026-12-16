export const typeDefs = `
  enum Role {
    JOB_SEEKER
    RECRUITER
    ADMIN
  }

  enum ApplicationStatus {
    APPLIED
    ASSESSMENT
    INTERVIEW
    SELECTED
    REJECTED
  }

  enum EmploymentType {
    FULL_TIME
    PART_TIME
    CONTRACT
    INTERNSHIP
  }

  enum ExperienceLevel {
    ENTRY
    JUNIOR
    MID
    SENIOR
    LEAD
  }

  enum InterviewMode {
    ONLINE
    PHONE
    ONSITE
  }

  enum InterviewStatus {
    SCHEDULED
    COMPLETED
    CANCELLED
  }

  enum JobStatus {
    DRAFT
    PUBLISHED
    CLOSED
    REPORTED
  }

  enum WorkMode {
    ONSITE
    REMOTE
    HYBRID
  }

  type ProfileLink {
    key: String!
    value: String!
  }

  type Profile {
    userId: ID!
    email: String!
    fullName: String!
    role: Role!
    phone: String
    avatarUrl: String
    headline: String
    summary: String
    location: String
    yearsExperience: Int!
    desiredSalaryMin: Int
    desiredSalaryMax: Int
    skills: [String!]!
    links: [ProfileLink!]!
    createdAt: String!
    updatedAt: String!
  }

  type Job {
    id: ID!
    companyId: ID!
    companyName: String!
    recruiterId: ID!
    recruiterName: String!
    title: String!
    description: String!
    location: String!
    workMode: WorkMode!
    employmentType: EmploymentType!
    experienceLevel: ExperienceLevel!
    salaryMin: Int
    salaryMax: Int
    status: JobStatus!
    postedAt: String
    closesAt: String
    skills: [String!]!
  }

  type JobConnection {
    content: [Job!]!
    page: Int!
    size: Int!
    totalElements: Int!
    totalPages: Int!
    last: Boolean!
  }

  type Application {
    id: ID!
    jobId: ID!
    jobTitle: String!
    seekerId: ID!
    resumeUrl: String!
    coverLetter: String!
    status: ApplicationStatus!
    appliedAt: String!
    updatedAt: String!
  }

  type ApplicationNote {
    id: ID!
    applicationId: ID!
    authorId: ID!
    authorRole: Role!
    note: String!
    createdAt: String!
  }

  type Interview {
    id: ID!
    applicationId: ID!
    jobId: ID!
    jobTitle: String!
    seekerId: ID!
    scheduledAt: String!
    durationMinutes: Int!
    mode: InterviewMode!
    locationOrLink: String!
    notes: String!
    status: InterviewStatus!
    createdAt: String!
    updatedAt: String!
  }

  type Dashboard {
    profile: Profile!
    savedJobs: [Job!]!
    applications: [Application!]!
    interviews: [Interview!]!
    recommendedJobs: [Job!]!
  }

  type RecruiterWorkspace {
    recruiterId: ID!
    postings: Int!
    publishedPostings: Int!
    applicants: Int!
    interviews: Int!
    recentApplicants: [Application!]!
  }

  type ResumeAccess {
    applicationId: ID!
    url: String!
    fileName: String!
    expiresInSeconds: Int!
  }

  type StatusCount {
    key: ApplicationStatus!
    count: Int!
  }

  type AdminAnalytics {
    jobs: Int!
    publishedJobs: Int!
    reportedJobs: Int!
    applications: Int!
    interviews: Int!
    applicationsByStatus: [StatusCount!]!
  }

  type Notification {
    id: ID!
    type: String!
    title: String!
    body: String!
    readAt: String
    createdAt: String!
  }

  type DeviceToken {
    token: String!
    platform: String!
    createdAt: String!
  }

  type NamedCount {
    key: String!
    count: Int!
  }

  type EngagementAnalytics {
    notificationsTotal: Int!
    unreadNotifications: Int!
    deviceTokens: Int!
    notificationsByType: [NamedCount!]!
    eventsByDay: [NamedCount!]!
  }

  input JobFiltersInput {
    query: String
    location: String
    workMode: WorkMode
    employmentType: EmploymentType
    experienceLevel: ExperienceLevel
    minSalary: Int
    maxSalary: Int
    skills: [String!]
    companyId: ID
    page: Int
    size: Int
  }

  input ProfileLinkInput {
    key: String!
    value: String!
  }

  input ProfileInput {
    headline: String
    summary: String
    location: String
    yearsExperience: Int!
    desiredSalaryMin: Int
    desiredSalaryMax: Int
    skills: [String!]!
    links: [ProfileLinkInput!]!
  }

  input ApplyToJobInput {
    jobId: ID!
    seekerId: ID!
    resumeUrl: String!
    coverLetter: String!
  }

  input NoteInput {
    authorId: ID!
    authorRole: Role!
    note: String!
  }

  input InterviewInput {
    applicationId: ID!
    scheduledAt: String!
    durationMinutes: Int!
    mode: InterviewMode!
    locationOrLink: String!
    notes: String
  }

  input JobPostingInput {
    companyId: ID!
    recruiterId: ID!
    title: String!
    description: String!
    location: String!
    workMode: WorkMode!
    employmentType: EmploymentType!
    experienceLevel: ExperienceLevel!
    salaryMin: Int!
    salaryMax: Int!
    status: JobStatus!
    closesAt: String
    skills: [String!]!
  }

  type Query {
    me: Profile!
    dashboard: Dashboard!
    jobs(filters: JobFiltersInput): JobConnection!
    job(id: ID!): Job
    recommendedJobs(skills: [String!], limit: Int): [Job!]!
    savedJobs: [Job!]!
    applications: [Application!]!
    interviews: [Interview!]!
    recruiterWorkspace(recruiterId: ID!): RecruiterWorkspace!
    recruiterPostings(recruiterId: ID!, status: JobStatus): [Job!]!
    applicants(recruiterId: ID!, jobId: ID, status: ApplicationStatus): [Application!]!
    resumeAccess(applicationId: ID!): ResumeAccess!
    recruiterInterviews(recruiterId: ID!): [Interview!]!
    adminAnalytics: AdminAnalytics!
    moderatedJobs(status: JobStatus): [Job!]!
    notifications(limit: Int = 50): [Notification!]!
    notificationUnreadCount: Int!
    engagementAnalytics: EngagementAnalytics!
  }

  type Mutation {
    updateMyProfile(input: ProfileInput!): Profile!
    saveJob(id: ID!): Boolean!
    unsaveJob(id: ID!): Boolean!
    applyToJob(input: ApplyToJobInput!): Application!
    updateApplicationStatus(id: ID!, status: ApplicationStatus!): Application!
    addApplicationNote(id: ID!, input: NoteInput!): ApplicationNote!
    scheduleInterview(input: InterviewInput!): Interview!
    updateInterviewStatus(id: ID!, status: InterviewStatus!): Interview!
    createJobPosting(input: JobPostingInput!): Job!
    setJobPostingStatus(id: ID!, status: JobStatus!): Job!
    updateApplicantStatus(id: ID!, status: ApplicationStatus!): Application!
    scheduleRecruiterInterview(input: InterviewInput!): Interview!
    updateRecruiterInterviewStatus(id: ID!, status: InterviewStatus!): Interview!
    moderateJob(id: ID!, status: JobStatus!): Job!
    markNotificationRead(id: ID!): Boolean!
    markAllNotificationsRead: Int!
    registerDeviceToken(token: String!, platform: String!): Boolean!
    recordActivityEvent(eventType: String!, metadata: String): Boolean!
  }
`;
