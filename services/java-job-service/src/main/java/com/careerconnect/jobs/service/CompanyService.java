package com.careerconnect.jobs.service;

import com.careerconnect.jobs.dto.CompanyRequest;
import com.careerconnect.jobs.dto.CompanyResponse;
import java.util.List;
import java.util.UUID;

public interface CompanyService {

  CompanyResponse create(CompanyRequest request);

  CompanyResponse get(UUID id);

  List<CompanyResponse> list();
}
