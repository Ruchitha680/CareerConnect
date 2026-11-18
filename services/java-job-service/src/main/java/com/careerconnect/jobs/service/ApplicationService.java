package com.careerconnect.jobs.service;

import com.careerconnect.jobs.dto.ApplicationNoteRequest;
import com.careerconnect.jobs.dto.ApplicationNoteResponse;
import com.careerconnect.jobs.dto.ApplicationRequest;
import com.careerconnect.jobs.dto.ApplicationResponse;
import com.careerconnect.jobs.dto.ApplicationStatusRequest;
import java.util.List;
import java.util.UUID;

public interface ApplicationService {

  ApplicationResponse apply(ApplicationRequest request);

  List<ApplicationResponse> listForSeeker(UUID seekerId);

  ApplicationResponse updateStatus(UUID id, ApplicationStatusRequest request);

  ApplicationNoteResponse addNote(UUID applicationId, ApplicationNoteRequest request);

  List<ApplicationNoteResponse> listNotes(UUID applicationId);
}
