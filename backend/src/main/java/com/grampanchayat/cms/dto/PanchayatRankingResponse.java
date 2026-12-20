package com.grampanchayat.cms.dto;

public class PanchayatRankingResponse {
    private int rank;
    private Long id;
    private String officeCode;
    private String name;
    private String taluk;
    private String district;
    private String address;
    private String contactPhone;
    private String contactEmail;
    private long totalComplaints;
    private long pendingComplaints;
    private long inProgressComplaints;
    private long resolvedComplaints;
    private double resolutionPercentage;
    private boolean hasAdmin;

    public int getRank() { return rank; }
    public void setRank(int rank) { this.rank = rank; }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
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
    public long getTotalComplaints() { return totalComplaints; }
    public void setTotalComplaints(long totalComplaints) { this.totalComplaints = totalComplaints; }
    public long getPendingComplaints() { return pendingComplaints; }
    public void setPendingComplaints(long pendingComplaints) { this.pendingComplaints = pendingComplaints; }
    public long getInProgressComplaints() { return inProgressComplaints; }
    public void setInProgressComplaints(long inProgressComplaints) { this.inProgressComplaints = inProgressComplaints; }
    public long getResolvedComplaints() { return resolvedComplaints; }
    public void setResolvedComplaints(long resolvedComplaints) { this.resolvedComplaints = resolvedComplaints; }
    public double getResolutionPercentage() { return resolutionPercentage; }
    public void setResolutionPercentage(double resolutionPercentage) { this.resolutionPercentage = resolutionPercentage; }
    public boolean isHasAdmin() { return hasAdmin; }
    public void setHasAdmin(boolean hasAdmin) { this.hasAdmin = hasAdmin; }
}
