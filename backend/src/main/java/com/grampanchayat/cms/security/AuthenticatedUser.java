package com.grampanchayat.cms.security;

import com.grampanchayat.cms.entity.UserRole;

/**
 * Principal stored in Spring SecurityContext after JWT validation.
 */
public class AuthenticatedUser {
    private final Long id;
    private final String email;
    private final String fullName;
    private final UserRole role;
    private final Long panchayatId;

    public AuthenticatedUser(Long id, String email, String fullName, UserRole role) {
        this(id, email, fullName, role, null);
    }

    public AuthenticatedUser(Long id, String email, String fullName, UserRole role, Long panchayatId) {
        this.id = id;
        this.email = email;
        this.fullName = fullName;
        this.role = role;
        this.panchayatId = panchayatId;
    }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getFullName() { return fullName; }
    public UserRole getRole() { return role; }
    public Long getPanchayatId() { return panchayatId; }
}
