package com.grampanchayat.cms.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class PanchayatRequest {

    @NotBlank(message = "Unique Office ID is required (e.g., GP-OFF-106)")
    @Pattern(regexp = "^(?i)GP-OFF-\\d+$", message = "Unique Office ID must use GP-OFF- followed by digits (e.g., GP-OFF-106)")
    private String officeCode;

    @NotBlank(message = "Gram Panchayat office name is required")
    @Size(min = 3, max = 150, message = "Office name must be between 3 and 150 characters")
    private String name;

    @NotBlank(message = "Taluk is required")
    @Size(min = 2, max = 100, message = "Taluk must be between 2 and 100 characters")
    private String taluk;

    @NotBlank(message = "District is required")
    @Size(min = 2, max = 100, message = "District must be between 2 and 100 characters")
    private String district;

    @NotBlank(message = "Office address is required")
    @Size(min = 5, max = 300, message = "Address must be between 5 and 300 characters")
    private String address;

    @Pattern(regexp = "^$|^[6-9]\\d{9}$", message = "Enter a valid 10-digit Indian mobile number")
    private String contactPhone;

    @Email(message = "Enter a valid official contact email")
    private String contactEmail;

    public String getOfficeCode() { return officeCode; }
    public void setOfficeCode(String officeCode) { this.officeCode = officeCode; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getTaluk() { return taluk; }
    public void setTaluk(String taluk) { this.taluk = taluk; }
    public String getDistrict() { return district; }
    public void setDistrict(String district) { this.district = district; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getContactPhone() { return contactPhone; }
    public void setContactPhone(String contactPhone) { this.contactPhone = contactPhone; }
    public String getContactEmail() { return contactEmail; }
    public void setContactEmail(String contactEmail) { this.contactEmail = contactEmail; }
}
