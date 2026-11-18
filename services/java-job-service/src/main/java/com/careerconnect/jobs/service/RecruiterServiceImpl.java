package com.careerconnect.jobs.service;

import com.careerconnect.jobs.dto.RecruiterRequest;
import com.careerconnect.jobs.dto.RecruiterResponse;
import com.careerconnect.jobs.exception.ConflictException;
import com.careerconnect.jobs.entity.Recruiter;
import com.careerconnect.jobs.exception.ResourceNotFoundException;
import com.careerconnect.jobs.mapper.DomainMapper;
import com.careerconnect.jobs.repository.CompanyRepository;
import com.careerconnect.jobs.repository.RecruiterRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class RecruiterServiceImpl implements RecruiterService {

  private final RecruiterRepository recruiterRepository;
  private final CompanyRepository companyRepository;
  private final DomainMapper mapper;

  public RecruiterServiceImpl(
      RecruiterRepository recruiterRepository,
      CompanyRepository companyRepository,
      DomainMapper mapper) {
    this.recruiterRepository = recruiterRepository;
    this.companyRepository = companyRepository;
    this.mapper = mapper;
  }

  @Override
  public RecruiterResponse create(RecruiterRequest request) {
    if (!companyRepository.existsById(request.companyId())) {
      throw new ResourceNotFoundException("Company not found: " + request.companyId());
    }
    if (recruiterRepository.findByUserId(request.userId()).isPresent()) {
      throw new ConflictException("A recruiter already uses user: " + request.userId());
    }
    return mapper.toRecruiterResponse(recruiterRepository.save(mapper.toRecruiter(request)));
  }

  @Override
  @Transactional(readOnly = true)
  public RecruiterResponse get(UUID id) {
    return recruiterRepository
        .findById(id)
        .map(mapper::toRecruiterResponse)
        .orElseThrow(() -> new ResourceNotFoundException("Recruiter not found: " + id));
  }

  @Override
  @Transactional(readOnly = true)
  public List<RecruiterResponse> list(UUID companyId) {
    List<Recruiter> recruiters =
        companyId == null
            ? recruiterRepository.findAll()
            : recruiterRepository.findByCompanyId(companyId);
    return recruiters.stream().map(mapper::toRecruiterResponse).toList();
  }
}
