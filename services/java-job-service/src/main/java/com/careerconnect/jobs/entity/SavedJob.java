package com.careerconnect.jobs.entity;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "saved_jobs", schema = "jobs")
public class SavedJob {

  @EmbeddedId private SavedJobId id;

  @Column(name = "created_at", nullable = false, updatable = false)
  private Instant createdAt;

  @PrePersist
  void onCreate() {
    if (createdAt == null) {
      createdAt = Instant.now();
    }
  }

  public SavedJob() {}

  public SavedJob(SavedJobId id) {
    this.id = id;
  }

  public SavedJobId getId() {
    return id;
  }

  public void setId(SavedJobId id) {
    this.id = id;
  }

  public Instant getCreatedAt() {
    return createdAt;
  }

  public void setCreatedAt(Instant createdAt) {
    this.createdAt = createdAt;
  }
}
