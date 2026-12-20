package com.grampanchayat.cms.dto;

import com.grampanchayat.cms.entity.ComplaintStatus;

import java.time.LocalDateTime;

public class ComplaintSummaryResponse {
    private Long id;
    private String complaintCode;
    private String title;
    private String categoryName;
    private Long panchayatId;
    private String panchayatCode;
    private String panchayatName;
    private String villageName;
    private String locationDetails;
    private String citizenName;
    private String citizenMobile;
    private String departmentName;
    private String officialName;
    private ComplaintStatus status;
    private String statusLabel;
    private boolean hasImage;
    private LocalDateTime submittedAt;
    private LocalDateTime resolvedAt;

    public ComplaintSummaryResponse(Long id, String complaintCode, String title, String categoryName,
                                    Long panchayatId, String panchayatCode, String panchayatName,
                                    String villageName, String locationDetails, String citizenName,
                                    String citizenMobile, String departmentName, String officialName,
                                    ComplaintStatus status, boolean hasImage,
                                    LocalDateTime submittedAt, LocalDateTime resolvedAt) {
        this.id = id;
        this.complaintCode = complaintCode;
        this.title = title;
        this.categoryName = categoryName;
        this.panchayatId = panchayatId;
        this.panchayatCode = panchayatCode;
        this.panchayatName = panchayatName;
        this.villageName = villageName;
        this.locationDetails = locationDetails;
        this.citizenName = citizenName;
        this.citizenMobile = citizenMobile;
        this.departmentName = departmentName;
        this.officialName = officialName;
        this.status = status;
        this.statusLabel = status.getLabel();
        this.hasImage = hasImage;
        this.submittedAt = submittedAt;
        this.resolvedAt = resolvedAt;
    }

    public Long getId() { return id; }
    public String getComplaintCode() { return complaintCode; }
    public String getTitle() { return title; }
    public String getCategoryName() { return categoryName; }
    public Long getPanchayatId() { return panchayatId; }
    public String getPanchayatCode() { return panchayatCode; }
    public String getPanchayatName() { return panchayatName; }
    public String getVillageName() { return villageName; }
    public String getLocationDetails() { return locationDetails; }
    public String getCitizenName() { return citizenName; }
    public String getCitizenMobile() { return citizenMobile; }
    public String getDepartmentName() { return departmentName; }
    public String getOfficialName() { return officialName; }
    public ComplaintStatus getStatus() { return status; }
    public String getStatusLabel() { return statusLabel; }
    public boolean isHasImage() { return hasImage; }
    public LocalDateTime getSubmittedAt() { return submittedAt; }
    public LocalDateTime getResolvedAt() { return resolvedAt; }
}
