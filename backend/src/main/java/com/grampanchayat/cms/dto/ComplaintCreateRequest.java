package com.grampanchayat.cms.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class ComplaintCreateRequest {

    @NotNull(message = "Please select the Gram Panchayat office")
    private Long panchayatId;

    @NotNull(message = "Please select a complaint category")
    private Long categoryId;

    @NotBlank(message = "Complaint title is required")
    @Size(min = 5, max = 180, message = "Title must be between 5 and 180 characters")
    private String title;

    @NotBlank(message = "Detailed description is required")
    @Size(min = 15, max = 3000, message = "Description must be between 15 and 3000 characters")
    private String description;

    @NotBlank(message = "Village name is required")
    @Size(min = 2, max = 120, message = "Village name must be between 2 and 120 characters")
    private String villageName;

    @NotBlank(message = "Location details are required")
    @Size(min = 3, max = 255, message = "Location details must be between 3 and 255 characters")
    private String locationDetails;

    // Optional fields preserved for future GPS Location Mapping
    private BigDecimal latitude;
    private BigDecimal longitude;

    public Long getPanchayatId() { return panchayatId; }
    public void setPanchayatId(Long panchayatId) { this.panchayatId = panchayatId; }
    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }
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
}
