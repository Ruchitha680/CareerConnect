package com.careerconnect.jobs.service;

import com.careerconnect.jobs.dto.RecruiterRequest;
import com.careerconnect.jobs.dto.RecruiterResponse;
import java.util.List;
import java.util.UUID;

public interface RecruiterService {

  RecruiterResponse create(RecruiterRequest request);

  RecruiterResponse get(UUID id);

  List<RecruiterResponse> list(UUID companyId);
}
