package com.careerconnect.jobs.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

import com.careerconnect.jobs.dto.InterviewRequest;
import com.careerconnect.jobs.dto.InterviewResponse;
import com.careerconnect.jobs.dto.InterviewStatusRequest;
import com.careerconnect.jobs.entity.Application;
import com.careerconnect.jobs.entity.Interview;
import com.careerconnect.jobs.entity.InterviewMode;
import com.careerconnect.jobs.entity.InterviewStatus;
import com.careerconnect.jobs.entity.Job;
import com.careerconnect.jobs.exception.ResourceNotFoundException;
import com.careerconnect.jobs.mapper.DomainMapper;
import com.careerconnect.jobs.repository.ApplicationRepository;
import com.careerconnect.jobs.repository.InterviewRepository;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class InterviewServiceTest {

  @Mock private InterviewRepository interviewRepository;
  @Mock private ApplicationRepository applicationRepository;

  private InterviewService service;

  @BeforeEach
  void setUp() {
    service = new InterviewServiceImpl(interviewRepository, applicationRepository, new DomainMapper());
  }

  @Test
  void scheduleCreatesInterview() {
    UUID applicationId = UUID.randomUUID();
    Application application = sampleApplication(applicationId);
    when(applicationRepository.findById(applicationId)).thenReturn(Optional.of(application));
    when(interviewRepository.save(any(Interview.class)))
        .thenAnswer(
            invocation -> {
              Interview interview = invocation.getArgument(0);
              interview.setId(UUID.randomUUID());
              return interview;
            });

    InterviewResponse result = service.schedule(interviewRequest(applicationId));

    assertEquals(applicationId, result.applicationId());
    assertEquals(InterviewStatus.SCHEDULED, result.status());
    assertEquals(45, result.durationMinutes());
  }

  @Test
  void updateStatusThrowsWhenInterviewIsMissing() {
    UUID id = UUID.randomUUID();
    when(interviewRepository.findById(id)).thenReturn(Optional.empty());

    assertThrows(
        ResourceNotFoundException.class,
        () -> service.updateStatus(id, new InterviewStatusRequest(InterviewStatus.COMPLETED)));
  }

  private InterviewRequest interviewRequest(UUID applicationId) {
    return new InterviewRequest(
        applicationId,
        Instant.now().plusSeconds(86400),
        45,
        InterviewMode.ONLINE,
        "https://meet.example.com/interview",
        "Technical round");
  }

  private Application sampleApplication(UUID id) {
    Job job = new Job();
    job.setId(UUID.randomUUID());
    job.setTitle("Java Developer");

    Application application = new Application();
    application.setId(id);
    application.setJob(job);
    application.setSeekerId(UUID.randomUUID());
    return application;
  }
}
