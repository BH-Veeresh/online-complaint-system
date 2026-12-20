package com.grampanchayat.cms.dto;

import com.grampanchayat.cms.entity.ComplaintStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class ComplaintDetailResponse {
    private Long id;
    private String complaintCode;
    private Long panchayatId;
    private String panchayatCode;
    private String panchayatName;
    private String panchayatTaluk;
    private String panchayatDistrict;
    private Long categoryId;
    private String categoryName;
    private String title;
    private String description;
    private String villageName;
    private String locationDetails;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String imagePath;
    private String resolvedImagePath;
    private Long citizenId;
    private String citizenName;
    private String citizenMobile;
    private String citizenEmail;
    private Long departmentId;
    private String departmentName;
    private Long officialId;
    private String officialName;
    private String officialDesignation;
    private String officialMobile;
    private ComplaintStatus status;
    private String statusLabel;
    private String adminRemarks;
    private String resolutionRemarks;
    private LocalDateTime submittedAt;
    private LocalDateTime resolvedAt;
    private LocalDateTime updatedAt;
    private List<StatusHistoryResponse> statusHistory;
    private FeedbackResponse feedback;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getComplaintCode() { return complaintCode; }
    public void setComplaintCode(String complaintCode) { this.complaintCode = complaintCode; }
    public Long getPanchayatId() { return panchayatId; }
    public void setPanchayatId(Long panchayatId) { this.panchayatId = panchayatId; }
    public String getPanchayatCode() { return panchayatCode; }
    public void setPanchayatCode(String panchayatCode) { this.panchayatCode = panchayatCode; }
    public String getPanchayatName() { return panchayatName; }
    public void setPanchayatName(String panchayatName) { this.panchayatName = panchayatName; }
    public String getPanchayatTaluk() { return panchayatTaluk; }
    public void setPanchayatTaluk(String panchayatTaluk) { this.panchayatTaluk = panchayatTaluk; }
    public String getPanchayatDistrict() { return panchayatDistrict; }
    public void setPanchayatDistrict(String panchayatDistrict) { this.panchayatDistrict = panchayatDistrict; }
    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getVillageName() { return villageName; }
    public void setVillageName(String villageName) { this.villageName = villageName; }
    public String getLocationDetails() { return locationDetails; }
    public void setLocationDetails(String locationDetails) { this.locationDetails = locationDetails; }
    public BigDecimal getLatitude() { return latitude; }
    public void setLatitude(BigDecimal latitude) { this.latitude = latitude; }
    public BigDecimal getLongitude() { return longitude; }
    public void setLongitude(BigDecimal longitude) { this.longitude = longitude; }
    public String getImagePath() { return imagePath; }
    public void setImagePath(String imagePath) { this.imagePath = imagePath; }
    public String getResolvedImagePath() { return resolvedImagePath; }
    public void setResolvedImagePath(String resolvedImagePath) { this.resolvedImagePath = resolvedImagePath; }
    public Long getCitizenId() { return citizenId; }
    public void setCitizenId(Long citizenId) { this.citizenId = citizenId; }
    public String getCitizenName() { return citizenName; }
    public void setCitizenName(String citizenName) { this.citizenName = citizenName; }
    public String getCitizenMobile() { return citizenMobile; }
    public void setCitizenMobile(String citizenMobile) { this.citizenMobile = citizenMobile; }
    public String getCitizenEmail() { return citizenEmail; }
    public void setCitizenEmail(String citizenEmail) { this.citizenEmail = citizenEmail; }
    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }
    public Long getOfficialId() { return officialId; }
    public void setOfficialId(Long officialId) { this.officialId = officialId; }
    public String getOfficialName() { return officialName; }
    public void setOfficialName(String officialName) { this.officialName = officialName; }
    public String getOfficialDesignation() { return officialDesignation; }
    public void setOfficialDesignation(String officialDesignation) { this.officialDesignation = officialDesignation; }
    public String getOfficialMobile() { return officialMobile; }
    public void setOfficialMobile(String officialMobile) { this.officialMobile = officialMobile; }
    public ComplaintStatus getStatus() { return status; }
    public void setStatus(ComplaintStatus status) {
        this.status = status;
        this.statusLabel = status != null ? status.getLabel() : null;
    }
    public String getStatusLabel() { return statusLabel; }
    public String getAdminRemarks() { return adminRemarks; }
    public void setAdminRemarks(String adminRemarks) { this.adminRemarks = adminRemarks; }
    public String getResolutionRemarks() { return resolutionRemarks; }
    public void setResolutionRemarks(String resolutionRemarks) { this.resolutionRemarks = resolutionRemarks; }
    public LocalDateTime getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(LocalDateTime submittedAt) { this.submittedAt = submittedAt; }
    public LocalDateTime getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(LocalDateTime resolvedAt) { this.resolvedAt = resolvedAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    public List<StatusHistoryResponse> getStatusHistory() { return statusHistory; }
    public void setStatusHistory(List<StatusHistoryResponse> statusHistory) { this.statusHistory = statusHistory; }
    public FeedbackResponse getFeedback() { return feedback; }
    public void setFeedback(FeedbackResponse feedback) { this.feedback = feedback; }
}
