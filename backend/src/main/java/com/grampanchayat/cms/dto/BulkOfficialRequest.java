package com.grampanchayat.cms.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.util.List;

public class BulkOfficialRequest {

    @NotNull(message = "Department is required")
    private Long departmentId;

    @NotEmpty(message = "Please add at least one official")
    @Valid
    private List<OfficialItem> officials;

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }
    public List<OfficialItem> getOfficials() { return officials; }
    public void setOfficials(List<OfficialItem> officials) { this.officials = officials; }

    public static class OfficialItem {

        @NotBlank(message = "Official full name is required")
        @Size(min = 2, max = 120, message = "Name must be between 2 and 120 characters")
        private String fullName;

        @NotBlank(message = "Designation is required")
        @Size(min = 2, max = 120, message = "Designation must be between 2 and 120 characters")
        private String designation;

        @NotBlank(message = "Mobile number is required")
        @Pattern(regexp = "^[6-9]\\d{9}$", message = "Enter a valid 10-digit Indian mobile number")
        private String mobileNumber;

        @Email(message = "Enter a valid email address")
        private String email;

        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getDesignation() { return designation; }
        public void setDesignation(String designation) { this.designation = designation; }
        public String getMobileNumber() { return mobileNumber; }
        public void setMobileNumber(String mobileNumber) { this.mobileNumber = mobileNumber; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
    }
}
