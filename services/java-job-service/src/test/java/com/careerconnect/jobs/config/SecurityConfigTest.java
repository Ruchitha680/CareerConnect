package com.careerconnect.jobs.config;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.careerconnect.jobs.controller.JobController;
import com.careerconnect.jobs.service.JobService;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(JobController.class)
@Import(SecurityConfig.class)
@TestPropertySource(
    properties =
        "spring.autoconfigure.exclude=org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration")
class SecurityConfigTest {

  @Autowired private MockMvc mockMvc;

  @MockBean private JobService jobService;

  @Test
  void rejectsRequestsWithoutAnAccessToken() throws Exception {
    mockMvc.perform(get("/api/jobs")).andExpect(status().isUnauthorized());
  }

  @Test
  void allowsJobSeekersToReadJobs() throws Exception {
    mockMvc
        .perform(get("/api/jobs").with(jwt().authorities(new SimpleGrantedAuthority("ROLE_JOB_SEEKER"))))
        .andExpect(status().isOk());
  }

  @Test
  void deniesJobSeekersPermissionToCreateJobs() throws Exception {
    mockMvc
        .perform(post("/api/jobs").with(jwt().authorities(new SimpleGrantedAuthority("ROLE_JOB_SEEKER"))))
        .andExpect(status().isForbidden());
  }

  @Test
  void allowsJobSeekersToSaveJobs() throws Exception {
    mockMvc
        .perform(
            post("/api/jobs/{id}/save", UUID.randomUUID())
                .param("userId", UUID.randomUUID().toString())
                .with(jwt().authorities(new SimpleGrantedAuthority("ROLE_JOB_SEEKER"))))
        .andExpect(status().isNoContent());
  }

  @Test
  void allowsRecruitersToCreateJobs() throws Exception {
    mockMvc
        .perform(post("/api/jobs").with(jwt().authorities(new SimpleGrantedAuthority("ROLE_RECRUITER"))))
        .andExpect(status().isBadRequest());
  }
}
