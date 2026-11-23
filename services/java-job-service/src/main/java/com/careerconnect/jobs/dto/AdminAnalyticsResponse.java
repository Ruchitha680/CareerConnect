package com.careerconnect.jobs.dto;

import com.careerconnect.jobs.entity.ApplicationStatus;
import java.util.Map;

public record AdminAnalyticsResponse(
    long jobs,
    long publishedJobs,
    long reportedJobs,
    long applications,
    long interviews,
    Map<ApplicationStatus, Long> applicationsByStatus) {}
