package com.careerconnect.jobs.service;

import com.careerconnect.jobs.dto.InterviewRequest;
import com.careerconnect.jobs.dto.InterviewResponse;
import com.careerconnect.jobs.dto.InterviewStatusRequest;
import java.util.List;
import java.util.UUID;

public interface InterviewService {

  InterviewResponse schedule(InterviewRequest request);

  List<InterviewResponse> listForSeeker(UUID seekerId);

  InterviewResponse updateStatus(UUID id, InterviewStatusRequest request);
}
