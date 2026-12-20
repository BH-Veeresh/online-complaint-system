package com.grampanchayat.cms.dto;

import java.time.LocalDateTime;

public class FeedbackResponse {
    private Long id;
    private String complaintCode;
    private String citizenName;
    private int rating;
    private String message;
    private LocalDateTime createdAt;

    public FeedbackResponse(Long id, String complaintCode, String citizenName,
                            int rating, String message, LocalDateTime createdAt) {
        this.id = id;
        this.complaintCode = complaintCode;
        this.citizenName = citizenName;
        this.rating = rating;
        this.message = message;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public String getComplaintCode() { return complaintCode; }
    public String getCitizenName() { return citizenName; }
    public int getRating() { return rating; }
    public String getMessage() { return message; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
