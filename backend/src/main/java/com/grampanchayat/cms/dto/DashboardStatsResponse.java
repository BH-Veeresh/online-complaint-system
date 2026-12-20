package com.grampanchayat.cms.dto;

public class DashboardStatsResponse {
    private long totalComplaints;
    private long newComplaints;
    private long pendingComplaints;
    private long inProgressComplaints;
    private long resolvedComplaints;
    private long rejectedComplaints;
    private long totalPanchayats;

    public DashboardStatsResponse(long totalComplaints, long newComplaints, long pendingComplaints,
                                  long inProgressComplaints, long resolvedComplaints, long rejectedComplaints) {
        this(totalComplaints, newComplaints, pendingComplaints, inProgressComplaints, resolvedComplaints, rejectedComplaints, 0L);
    }

    public DashboardStatsResponse(long totalComplaints, long newComplaints, long pendingComplaints,
                                  long inProgressComplaints, long resolvedComplaints, long rejectedComplaints,
                                  long totalPanchayats) {
        this.totalComplaints = totalComplaints;
        this.newComplaints = newComplaints;
        this.pendingComplaints = pendingComplaints;
        this.inProgressComplaints = inProgressComplaints;
        this.resolvedComplaints = resolvedComplaints;
        this.rejectedComplaints = rejectedComplaints;
        this.totalPanchayats = totalPanchayats;
    }

    public long getTotalComplaints() { return totalComplaints; }
    public long getNewComplaints() { return newComplaints; }
    public long getPendingComplaints() { return pendingComplaints; }
    public long getInProgressComplaints() { return inProgressComplaints; }
    public long getResolvedComplaints() { return resolvedComplaints; }
    public long getRejectedComplaints() { return rejectedComplaints; }
    public long getTotalPanchayats() { return totalPanchayats; }
}
