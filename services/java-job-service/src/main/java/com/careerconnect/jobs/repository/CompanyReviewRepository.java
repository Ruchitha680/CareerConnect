package com.careerconnect.jobs.repository;

import com.careerconnect.jobs.entity.CompanyReview;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CompanyReviewRepository extends JpaRepository<CompanyReview, UUID> {

  List<CompanyReview> findByCompanyIdOrderByCreatedAtDesc(UUID companyId);

  boolean existsByCompanyIdAndSeekerId(UUID companyId, UUID seekerId);

  java.util.Optional<CompanyReview> findByCompanyIdAndSeekerId(UUID companyId, UUID seekerId);

  @Query("select avg(r.rating) from CompanyReview r where r.company.id = :companyId")
  Double averageRating(@Param("companyId") UUID companyId);
}
