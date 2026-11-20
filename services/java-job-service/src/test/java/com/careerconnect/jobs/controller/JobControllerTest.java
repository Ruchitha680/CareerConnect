package com.careerconnect.jobs.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.careerconnect.jobs.config.SecurityConfig;
import com.careerconnect.jobs.dto.JobResponse;
import com.careerconnect.jobs.dto.PagedResponse;
import com.careerconnect.jobs.entity.EmploymentType;
import com.careerconnect.jobs.entity.ExperienceLevel;
import com.careerconnect.jobs.entity.JobStatus;
import com.careerconnect.jobs.entity.WorkMode;
import com.careerconnect.jobs.service.JobService;
import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.domain.Pageable;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(JobController.class)
@AutoConfigureMockMvc(addFilters = false)
@Import(SecurityConfig.class)
@TestPropertySource(
    properties =
        "spring.autoconfigure.exclude=org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration")
class JobControllerTest {

  @Autowired private MockMvc mockMvc;

  @MockBean private JobService jobService;

  @Test
  void searchReturnsPagedJobs() throws Exception {
    UUID id = UUID.randomUUID();
    when(jobService.search(any(), any(Pageable.class)))
        .thenReturn(
            new PagedResponse<>(List.of(sampleResponse(id)), 0, 20, 1, 1, true));

    mockMvc
        .perform(get("/api/jobs").param("query", "java").param("workMode", "REMOTE"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.totalElements").value(1))
        .andExpect(jsonPath("$.content[0].id").value(id.toString()))
        .andExpect(jsonPath("$.content[0].title").value("Java Developer"));
  }

  @Test
  void createReturnsCreatedJob() throws Exception {
    UUID id = UUID.randomUUID();
    when(jobService.create(any())).thenReturn(sampleResponse(id));

    mockMvc
        .perform(
            post("/api/jobs")
                .contentType(MediaType.APPLICATION_JSON)
                .content(validJobJson()))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.id").value(id.toString()));
  }

  @Test
  void createRejectsBlankTitle() throws Exception {
    mockMvc
        .perform(
            post("/api/jobs")
                .contentType(MediaType.APPLICATION_JSON)
                .content(validJobJson().replace("\"title\": \"Java Developer\"", "\"title\": \"\"")))
        .andExpect(status().isBadRequest());

    verify(jobService, never()).create(any());
  }

  @Test
  void deleteReturnsNoContent() throws Exception {
    UUID id = UUID.randomUUID();

    mockMvc.perform(delete("/api/jobs/{id}", id)).andExpect(status().isNoContent());

    verify(jobService).delete(id);
  }

  @Test
  void saveJobReturnsNoContent() throws Exception {
    UUID jobId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();

    mockMvc
        .perform(post("/api/jobs/{id}/save", jobId).param("userId", userId.toString()))
        .andExpect(status().isNoContent());

    verify(jobService).saveJob(jobId, userId);
  }

  @Test
  void savedJobsReturnsSavedJobs() throws Exception {
    UUID jobId = UUID.randomUUID();
    UUID userId = UUID.randomUUID();
    when(jobService.listSavedJobs(userId)).thenReturn(List.of(sampleResponse(jobId)));

    mockMvc
        .perform(get("/api/jobs/saved").param("userId", userId.toString()))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].id").value(jobId.toString()));
  }

  private JobResponse sampleResponse(UUID id) {
    return new JobResponse(
        id,
        UUID.randomUUID(),
        "TechNova",
        UUID.randomUUID(),
        "Ravi Recruiter",
        "Java Developer",
        "Build Spring Boot services.",
        "Bengaluru",
        WorkMode.REMOTE,
        EmploymentType.FULL_TIME,
        ExperienceLevel.MID,
        new BigDecimal("90000"),
        new BigDecimal("130000"),
        JobStatus.PUBLISHED,
        null,
        null,
        Set.of("Java", "Spring Boot"));
  }

  private String validJobJson() {
    return """
        {
          "companyId": "20000000-0000-4000-8000-000000000001",
          "recruiterId": "25000000-0000-4000-8000-000000000001",
          "title": "Java Developer",
          "description": "Build Spring Boot services.",
          "location": "Bengaluru",
          "workMode": "REMOTE",
          "employmentType": "FULL_TIME",
          "experienceLevel": "MID",
          "salaryMin": 90000,
          "salaryMax": 130000,
          "status": "PUBLISHED",
          "skills": ["Java", "Spring Boot"]
        }
        """;
  }
}
