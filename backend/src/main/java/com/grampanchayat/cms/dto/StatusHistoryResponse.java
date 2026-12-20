package com.grampanchayat.cms.dto;

import com.grampanchayat.cms.entity.ComplaintStatus;
import com.grampanchayat.cms.entity.UserRole;

import java.time.LocalDateTime;

public class StatusHistoryResponse {
    private Long id;
    private ComplaintStatus status;
    private String statusLabel;
    private String remarks;
    private UserRole updatedByRole;
    private String updatedByName;
    private LocalDateTime changedAt;

    public StatusHistoryResponse(Long id, ComplaintStatus status, String remarks,
                                 UserRole updatedByRole, String updatedByName, LocalDateTime changedAt) {
        this.id = id;
        this.status = status;
        this.statusLabel = status.getLabel();
        this.remarks = remarks;
        this.updatedByRole = updatedByRole;
        this.updatedByName = updatedByName;
        this.changedAt = changedAt;
    }

    public Long getId() { return id; }
    public ComplaintStatus getStatus() { return status; }
    public String getStatusLabel() { return statusLabel; }
    public String getRemarks() { return remarks; }
    public UserRole getUpdatedByRole() { return updatedByRole; }
    public String getUpdatedByName() { return updatedByName; }
    public LocalDateTime getChangedAt() { return changedAt; }
}
