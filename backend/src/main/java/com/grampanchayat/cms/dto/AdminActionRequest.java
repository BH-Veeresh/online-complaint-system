package com.grampanchayat.cms.dto;

import com.grampanchayat.cms.entity.ComplaintStatus;
import jakarta.validation.constraints.Size;

public class AdminActionRequest {

    private ComplaintStatus status;

    private Long departmentId;

    private Long officialId;

    @Size(max = 2000, message = "Remarks must not exceed 2000 characters")
    private String remarks;

    @Size(max = 2000, message = "Resolution remarks must not exceed 2000 characters")
    private String resolutionRemarks;

    public ComplaintStatus getStatus() { return status; }
    public void setStatus(ComplaintStatus status) { this.status = status; }
    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
    public Long getOfficialId() { return officialId; }
    public void setOfficialId(Long officialId) { this.officialId = officialId; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
    public String getResolutionRemarks() { return resolutionRemarks; }
    public void setResolutionRemarks(String resolutionRemarks) { this.resolutionRemarks = resolutionRemarks; }
}
