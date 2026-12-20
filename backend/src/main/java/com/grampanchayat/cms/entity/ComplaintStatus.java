package com.grampanchayat.cms.entity;

/**
 * Lifecycle statuses for a Gram Panchayat citizen complaint.
 */
public enum ComplaintStatus {
    SUBMITTED("Submitted"),
    VERIFIED("Verified"),
    ASSIGNED("Assigned"),
    IN_PROGRESS("In Progress"),
    RESOLVED("Resolved"),
    REJECTED("Rejected");

    private final String label;

    ComplaintStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
