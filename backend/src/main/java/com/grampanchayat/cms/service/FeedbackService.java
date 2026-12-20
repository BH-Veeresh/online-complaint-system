package com.grampanchayat.cms.service;

import com.grampanchayat.cms.dto.FeedbackRequest;
import com.grampanchayat.cms.dto.FeedbackResponse;
import com.grampanchayat.cms.entity.Complaint;
import com.grampanchayat.cms.entity.ComplaintStatus;
import com.grampanchayat.cms.entity.Feedback;
import com.grampanchayat.cms.exception.BadRequestException;
import com.grampanchayat.cms.exception.ConflictException;
import com.grampanchayat.cms.exception.ForbiddenException;
import com.grampanchayat.cms.repository.FeedbackRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FeedbackService {

    private final FeedbackRepository feedbackRepository;
    private final ComplaintService complaintService;

    public FeedbackService(FeedbackRepository feedbackRepository, ComplaintService complaintService) {
        this.feedbackRepository = feedbackRepository;
        this.complaintService = complaintService;
    }

    @Transactional
    public FeedbackResponse submitFeedback(Long citizenId, String complaintCode, FeedbackRequest request) {
        Complaint complaint = complaintService.findByCodeOrThrow(complaintCode);
        if (!complaint.getCitizen().getId().equals(citizenId)) {
            throw new ForbiddenException("You can only submit feedback for your own complaints.");
        }
        if (complaint.getStatus() != ComplaintStatus.RESOLVED) {
            throw new BadRequestException("Feedback can only be submitted after the complaint is resolved.");
        }
        if (feedbackRepository.existsByComplaintId(complaint.getId())) {
            throw new ConflictException("Feedback has already been submitted for this complaint.");
        }

        Feedback feedback = new Feedback();
        feedback.setComplaint(complaint);
        feedback.setCitizen(complaint.getCitizen());
        feedback.setRating(request.getRating());
        feedback.setMessage(request.getMessage().trim());

        feedback = feedbackRepository.save(feedback);
        return new FeedbackResponse(
                feedback.getId(),
                complaint.getComplaintCode(),
                complaint.getCitizen().getFullName(),
                feedback.getRating(),
                feedback.getMessage(),
                feedback.getCreatedAt()
        );
    }
}
