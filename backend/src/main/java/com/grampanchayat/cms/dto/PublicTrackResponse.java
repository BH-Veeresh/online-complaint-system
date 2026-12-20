package com.grampanchayat.cms.dto;

import com.grampanchayat.cms.entity.ComplaintStatus;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Sanitized complaint tracking view exposed on the public tracker
 * without leaking citizen contact PII or uploaded files.
 */
public class PublicTrackResponse {
    private String complaintCode;
    private Long panchayatId;
    private String panchayatCode;
    private String panchayatName;
    private String title;
    private String categoryName;
    private String villageName;
    private ComplaintStatus status;
    private String statusLabel;
    private String departmentName;
    private String officialName;
    private String adminRemarks;
    private String resolutionRemarks;
    private LocalDateTime submittedAt;
    private LocalDateTime resolvedAt;
    private List<StatusHistoryResponse> statusHistory;

    public String getComplaintCode() { return complaintCode; }
    public void setComplaintCode(String complaintCode) { this.complaintCode = complaintCode; }
    public Long getPanchayatId() { return panchayatId; }
    public void setPanchayatId(Long panchayatId) { this.panchayatId = panchayatId; }
    public String getPanchayatCode() { return panchayatCode; }
    public void setPanchayatCode(String panchayatCode) { this.panchayatCode = panchayatCode; }
    public String getPanchayatName() { return panchayatName; }
    public void setPanchayatName(String panchayatName) { this.panchayatName = panchayatName; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }
    public String getVillageName() { return villageName; }
    public void setVillageName(String villageName) { this.villageName = villageName; }
    public ComplaintStatus getStatus() { return status; }
    public void setStatus(ComplaintStatus status) {
        this.status = status;
        this.statusLabel = status != null ? status.getLabel() : null;
    }
    public String getStatusLabel() { return statusLabel; }
    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }
    public String getOfficialName() { return officialName; }
    public void setOfficialName(String officialName) { this.officialName = officialName; }
    public String getAdminRemarks() { return adminRemarks; }
    public void setAdminRemarks(String adminRemarks) { this.adminRemarks = adminRemarks; }
    public String getResolutionRemarks() { return resolutionRemarks; }
    public void setResolutionRemarks(String resolutionRemarks) { this.resolutionRemarks = resolutionRemarks; }
    public LocalDateTime getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(LocalDateTime submittedAt) { this.submittedAt = submittedAt; }
    public LocalDateTime getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(LocalDateTime resolvedAt) { this.resolvedAt = resolvedAt; }
    public List<StatusHistoryResponse> getStatusHistory() { return statusHistory; }
    public void setStatusHistory(List<StatusHistoryResponse> statusHistory) { this.statusHistory = statusHistory; }
}
