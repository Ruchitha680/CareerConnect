package com.careerconnect.jobs.service;

import com.careerconnect.jobs.dto.CompanyRequest;
import com.careerconnect.jobs.dto.CompanyResponse;
import com.careerconnect.jobs.exception.ConflictException;
import com.careerconnect.jobs.exception.ResourceNotFoundException;
import com.careerconnect.jobs.mapper.DomainMapper;
import com.careerconnect.jobs.repository.CompanyRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CompanyServiceImpl implements CompanyService {

  private final CompanyRepository companyRepository;
  private final DomainMapper mapper;

  public CompanyServiceImpl(CompanyRepository companyRepository, DomainMapper mapper) {
    this.companyRepository = companyRepository;
    this.mapper = mapper;
  }

  @Override
  public CompanyResponse create(CompanyRequest request) {
    String name = request.name().trim();
    if (companyRepository.findByNameIgnoreCase(name).isPresent()) {
      throw new ConflictException("Company already exists: " + name);
    }
    return mapper.toCompanyResponse(companyRepository.save(mapper.toCompany(request)));
  }

  @Override
  @Transactional(readOnly = true)
  public CompanyResponse get(UUID id) {
    return companyRepository
        .findById(id)
        .map(mapper::toCompanyResponse)
        .orElseThrow(() -> new ResourceNotFoundException("Company not found: " + id));
  }

  @Override
  @Transactional(readOnly = true)
  public List<CompanyResponse> list() {
    return companyRepository.findAll().stream().map(mapper::toCompanyResponse).toList();
  }
}
