package com.careerconnect.jobs.config;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.careerconnect.jobs.controller.AdminController;
import com.careerconnect.jobs.controller.RecruiterWorkspaceController;
import com.careerconnect.jobs.service.AdminWorkspaceService;
import com.careerconnect.jobs.service.RecruiterWorkspaceService;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest({RecruiterWorkspaceController.class, AdminController.class})
@Import(SecurityConfig.class)
@TestPropertySource(
    properties =
        "spring.autoconfigure.exclude=org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration")
class Phase10SecurityConfigTest {

  private static final UUID USER_ID = UUID.randomUUID();
  private static final UUID RECRUITER_ID = UUID.randomUUID();

  @Autowired private MockMvc mockMvc;

  @MockBean private RecruiterWorkspaceService recruiterWorkspaceService;
  @MockBean private AdminWorkspaceService adminWorkspaceService;

  @Test
  void deniesJobSeekersAccessToRecruiterWorkspace() throws Exception {
    mockMvc
        .perform(
            get("/api/recruiter/workspace")
                .param("recruiterId", RECRUITER_ID.toString())
                .with(
                    jwt().jwt(token -> token.subject(USER_ID.toString()))
                        .authorities(new SimpleGrantedAuthority("ROLE_JOB_SEEKER"))))
        .andExpect(status().isForbidden());
  }

  @Test
  void allowsRecruitersToReadTheirWorkspace() throws Exception {
    mockMvc
        .perform(
            get("/api/recruiter/workspace")
                .param("recruiterId", RECRUITER_ID.toString())
                .with(
                    jwt().jwt(token -> token.subject(USER_ID.toString()))
                        .authorities(new SimpleGrantedAuthority("ROLE_RECRUITER"))))
        .andExpect(status().isOk());
  }

  @Test
  void deniesRecruitersAccessToAdminAnalytics() throws Exception {
    mockMvc
        .perform(
            get("/api/admin/analytics")
                .with(
                    jwt().jwt(token -> token.subject(USER_ID.toString()))
                        .authorities(new SimpleGrantedAuthority("ROLE_RECRUITER"))))
        .andExpect(status().isForbidden());
  }

  @Test
  void allowsAdminsToReadAnalytics() throws Exception {
    mockMvc
        .perform(
            get("/api/admin/analytics")
                .with(
                    jwt().jwt(token -> token.subject(USER_ID.toString()))
                        .authorities(new SimpleGrantedAuthority("ROLE_ADMIN"))))
        .andExpect(status().isOk());
  }
}
