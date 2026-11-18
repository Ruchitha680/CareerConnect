package com.careerconnect.jobs.service;

import com.careerconnect.jobs.dto.InterviewRequest;
import com.careerconnect.jobs.dto.InterviewResponse;
import com.careerconnect.jobs.dto.InterviewStatusRequest;
import com.careerconnect.jobs.entity.Application;
import com.careerconnect.jobs.entity.Interview;
import com.careerconnect.jobs.exception.ResourceNotFoundException;
import com.careerconnect.jobs.mapper.DomainMapper;
import com.careerconnect.jobs.repository.ApplicationRepository;
import com.careerconnect.jobs.repository.InterviewRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class InterviewServiceImpl implements InterviewService {

  private final InterviewRepository interviewRepository;
  private final ApplicationRepository applicationRepository;
  private final DomainMapper mapper;

  public InterviewServiceImpl(
      InterviewRepository interviewRepository,
      ApplicationRepository applicationRepository,
      DomainMapper mapper) {
    this.interviewRepository = interviewRepository;
    this.applicationRepository = applicationRepository;
    this.mapper = mapper;
  }

  @Override
  public InterviewResponse schedule(InterviewRequest request) {
    Application application =
        applicationRepository
            .findById(request.applicationId())
            .orElseThrow(
                () ->
                    new ResourceNotFoundException(
                        "Application not found: " + request.applicationId()));
    return mapper.toInterviewResponse(
        interviewRepository.save(mapper.toInterview(request, application)));
  }

  @Override
  @Transactional(readOnly = true)
  public List<InterviewResponse> listForSeeker(UUID seekerId) {
    return interviewRepository.findByApplication_SeekerIdOrderByScheduledAtAsc(seekerId).stream()
        .map(mapper::toInterviewResponse)
        .toList();
  }

  @Override
  public InterviewResponse updateStatus(UUID id, InterviewStatusRequest request) {
    Interview interview =
        interviewRepository
            .findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Interview not found: " + id));
    interview.setStatus(request.status());
    return mapper.toInterviewResponse(interviewRepository.save(interview));
  }
}
