package com.careerconnect.jobs.controller;

import com.careerconnect.jobs.dto.CompanyRequest;
import com.careerconnect.jobs.dto.CompanyResponse;
import com.careerconnect.jobs.service.CompanyService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/companies")
public class CompanyController {

  private final CompanyService companyService;

  public CompanyController(CompanyService companyService) {
    this.companyService = companyService;
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public CompanyResponse create(@Valid @RequestBody CompanyRequest request) {
    return companyService.create(request);
  }

  @GetMapping
  public List<CompanyResponse> list() {
    return companyService.list();
  }

  @GetMapping("/{id}")
  public CompanyResponse get(@PathVariable UUID id) {
    return companyService.get(id);
  }
}
