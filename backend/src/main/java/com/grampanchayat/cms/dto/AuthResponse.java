package com.grampanchayat.cms.dto;

import com.grampanchayat.cms.entity.UserRole;

public class AuthResponse {
    private String token;
    private Long id;
    private String fullName;
    private String email;
    private String villageName;
    private String designation;
    private UserRole role;
    private Long panchayatId;
    private String panchayatCode;
    private String panchayatName;

    public AuthResponse(String token, Long id, String fullName, String email,
                        String villageName, String designation, UserRole role) {
        this(token, id, fullName, email, villageName, designation, role, null, null, null);
    }

    public AuthResponse(String token, Long id, String fullName, String email,
                        String villageName, String designation, UserRole role,
                        Long panchayatId, String panchayatCode, String panchayatName) {
        this.token = token;
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.villageName = villageName;
        this.designation = designation;
        this.role = role;
        this.panchayatId = panchayatId;
        this.panchayatCode = panchayatCode;
        this.panchayatName = panchayatName;
    }

    public String getToken() { return token; }
    public Long getId() { return id; }
    public String getFullName() { return fullName; }
    public String getEmail() { return email; }
    public String getVillageName() { return villageName; }
    public String getDesignation() { return designation; }
    public UserRole getRole() { return role; }
    public Long getPanchayatId() { return panchayatId; }
    public String getPanchayatCode() { return panchayatCode; }
    public String getPanchayatName() { return panchayatName; }
}
