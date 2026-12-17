package com.careerconnect.jobs.mapper;

import com.careerconnect.jobs.dto.ApplicationNoteRequest;
import com.careerconnect.jobs.dto.ApplicationNoteResponse;
import com.careerconnect.jobs.dto.ApplicationRequest;
import com.careerconnect.jobs.dto.ApplicationResponse;
import com.careerconnect.jobs.dto.CompanyRequest;
import com.careerconnect.jobs.dto.CompanyResponse;
import com.careerconnect.jobs.dto.CompanyReviewRequest;
import com.careerconnect.jobs.dto.CompanyReviewResponse;
import com.careerconnect.jobs.dto.InterviewRequest;
import com.careerconnect.jobs.dto.InterviewResponse;
import com.careerconnect.jobs.dto.JobRequest;
import com.careerconnect.jobs.dto.JobResponse;
import com.careerconnect.jobs.dto.RecruiterRequest;
import com.careerconnect.jobs.dto.RecruiterResponse;
import com.careerconnect.jobs.entity.Application;
import com.careerconnect.jobs.entity.ApplicationNote;
import com.careerconnect.jobs.entity.Company;
import com.careerconnect.jobs.entity.CompanyReview;
import com.careerconnect.jobs.entity.Interview;
import com.careerconnect.jobs.entity.Job;
import com.careerconnect.jobs.entity.Recruiter;
import java.util.LinkedHashSet;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

@Component
public class DomainMapper {

  public Company toCompany(CompanyRequest request) {
    Company company = new Company();
    company.setName(request.name());
    company.setWebsite(request.website());
    company.setLogoUrl(request.logoUrl());
    company.setDescription(request.description());
    return company;
  }

  public CompanyResponse toCompanyResponse(Company company) {
    return new CompanyResponse(
        company.getId(),
        company.getName(),
        company.getWebsite(),
        company.getLogoUrl(),
        company.getDescription(),
        company.getCreatedAt());
  }

  public CompanyReview toCompanyReview(CompanyReviewRequest request, Company company, UUID seekerId) {
    CompanyReview review = new CompanyReview();
    review.setCompany(company);
    review.setSeekerId(seekerId);
    review.setRating(request.rating());
    review.setTitle(request.title());
    review.setBody(request.body());
    return review;
  }

  public CompanyReviewResponse toCompanyReviewResponse(CompanyReview review) {
    return new CompanyReviewResponse(
        review.getId(),
        review.getCompany() == null ? null : review.getCompany().getId(),
        review.getSeekerId(),
        review.getRating(),
        review.getTitle(),
        review.getBody(),
        review.getCreatedAt());
  }

  public Recruiter toRecruiter(RecruiterRequest request) {
    Recruiter recruiter = new Recruiter();
    recruiter.setCompanyId(request.companyId());
    recruiter.setUserId(request.userId());
    recruiter.setFullName(request.fullName());
    recruiter.setTitle(request.title());
    return recruiter;
  }

  public RecruiterResponse toRecruiterResponse(Recruiter recruiter) {
    return new RecruiterResponse(
        recruiter.getId(),
        recruiter.getCompanyId(),
        recruiter.getUserId(),
        recruiter.getFullName(),
        recruiter.getTitle(),
        recruiter.getCreatedAt());
  }

  public Job toJob(JobRequest request, Company company, Recruiter recruiter) {
    Job job = new Job();
    updateJob(job, request, company, recruiter);
    return job;
  }

  public void updateJob(Job job, JobRequest request, Company company, Recruiter recruiter) {
    job.setCompany(company);
    job.setRecruiter(recruiter);
    job.setTitle(request.title());
    job.setDescription(request.description());
    job.setLocation(request.location());
    job.setWorkMode(request.workMode());
    job.setEmploymentType(request.employmentType());
    job.setExperienceLevel(request.experienceLevel());
    job.setSalaryMin(request.salaryMin());
    job.setSalaryMax(request.salaryMax());
    job.setStatus(request.status());
    job.setClosesAt(request.closesAt());
    job.setSkills(cleanSkills(request.skills()));
  }

  public JobResponse toJobResponse(Job job) {
    return new JobResponse(
        job.getId(),
        job.getCompany() == null ? null : job.getCompany().getId(),
        job.getCompany() == null ? null : job.getCompany().getName(),
        job.getRecruiter() == null ? null : job.getRecruiter().getId(),
        job.getRecruiter() == null ? null : job.getRecruiter().getFullName(),
        job.getTitle(),
        job.getDescription(),
        job.getLocation(),
        job.getWorkMode(),
        job.getEmploymentType(),
        job.getExperienceLevel(),
        job.getSalaryMin(),
        job.getSalaryMax(),
        job.getStatus(),
        job.getPostedAt(),
        job.getClosesAt(),
        job.getSkills() == null ? new LinkedHashSet<>() : new LinkedHashSet<>(job.getSkills()));
  }

  public Application toApplication(ApplicationRequest request, Job job) {
    Application application = new Application();
    application.setJob(job);
    application.setSeekerId(request.seekerId());
    application.setResumeUrl(request.resumeUrl());
    application.setCoverLetter(request.coverLetter());
    return application;
  }

  public ApplicationResponse toApplicationResponse(Application application) {
    Job job = application.getJob();
    return new ApplicationResponse(
        application.getId(),
        job == null ? null : job.getId(),
        job == null ? null : job.getTitle(),
        application.getSeekerId(),
        application.getResumeUrl(),
        application.getCoverLetter(),
        application.getStatus(),
        application.getAppliedAt(),
        application.getUpdatedAt());
  }

  public ApplicationNote toApplicationNote(ApplicationNoteRequest request, UUID applicationId) {
    ApplicationNote note = new ApplicationNote();
    note.setApplicationId(applicationId);
    note.setAuthorId(request.authorId());
    note.setAuthorRole(request.authorRole());
    note.setNote(request.note());
    return note;
  }

  public ApplicationNoteResponse toApplicationNoteResponse(ApplicationNote note) {
    return new ApplicationNoteResponse(
        note.getId(),
        note.getApplicationId(),
        note.getAuthorId(),
        note.getAuthorRole(),
        note.getNote(),
        note.getCreatedAt());
  }

  public Interview toInterview(InterviewRequest request, Application application) {
    Interview interview = new Interview();
    interview.setApplication(application);
    interview.setScheduledAt(request.scheduledAt());
    interview.setDurationMinutes(request.durationMinutes());
    interview.setMode(request.mode());
    interview.setLocationOrLink(request.locationOrLink());
    interview.setNotes(request.notes());
    return interview;
  }

  public InterviewResponse toInterviewResponse(Interview interview) {
    Application application = interview.getApplication();
    Job job = application == null ? null : application.getJob();
    return new InterviewResponse(
        interview.getId(),
        application == null ? null : application.getId(),
        job == null ? null : job.getId(),
        job == null ? null : job.getTitle(),
        application == null ? null : application.getSeekerId(),
        interview.getScheduledAt(),
        interview.getDurationMinutes(),
        interview.getMode(),
        interview.getLocationOrLink(),
        interview.getNotes(),
        interview.getStatus(),
        interview.getCreatedAt(),
        interview.getUpdatedAt());
  }

  private Set<String> cleanSkills(Set<String> skills) {
    if (skills == null) {
      return new LinkedHashSet<>();
    }
    return skills.stream()
        .filter(value -> value != null && !value.isBlank())
        .map(String::trim)
        .collect(Collectors.toCollection(LinkedHashSet::new));
  }
}
