package com.careerconnect.jobs.repository;

import com.careerconnect.jobs.entity.Company;
import java.util.UUID;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CompanyRepository extends JpaRepository<Company, UUID> {

  Optional<Company> findByNameIgnoreCase(String name);
}
