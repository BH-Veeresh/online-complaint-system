package com.grampanchayat.cms.dto;

public class PanchayatSummaryResponse {
    private Long id;
    private String officeCode;
    private String name;
    private String taluk;
    private String district;
    private String address;
    private String contactPhone;
    private String contactEmail;
    private boolean hasAdmin;
    private String adminUsername;

    public PanchayatSummaryResponse(Long id, String officeCode, String name, String taluk, String district,
                                    String address, String contactPhone, String contactEmail,
                                    boolean hasAdmin, String adminUsername) {
        this.id = id;
        this.officeCode = officeCode;
        this.name = name;
        this.taluk = taluk;
        this.district = district;
        this.address = address;
        this.contactPhone = contactPhone;
        this.contactEmail = contactEmail;
        this.hasAdmin = hasAdmin;
        this.adminUsername = adminUsername;
    }

    public Long getId() { return id; }
    public String getOfficeCode() { return officeCode; }
    public String getName() { return name; }
    public String getTaluk() { return taluk; }
    public String getDistrict() { return district; }
    public String getAddress() { return address; }
    public String getContactPhone() { return contactPhone; }
    public String getContactEmail() { return contactEmail; }
    public boolean isHasAdmin() { return hasAdmin; }
    public String getAdminUsername() { return adminUsername; }
}
