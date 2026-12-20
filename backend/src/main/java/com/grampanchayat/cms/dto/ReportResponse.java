package com.grampanchayat.cms.dto;

import java.util.List;

public class ReportResponse {

    public static class CountItem {
        private String label;
        private long count;

        public CountItem(String label, long count) {
            this.label = label;
            this.count = count;
        }

        public String getLabel() { return label; }
        public long getCount() { return count; }
    }

    private DashboardStatsResponse summary;
    private List<CountItem> categoryBreakdown;
    private List<CountItem> villageBreakdown;
    private List<CountItem> statusBreakdown;
    private long totalFeedbackCount;
    private double averageRating;
    private List<FeedbackResponse> recentFeedback;
    private List<PanchayatRankingResponse> panchayatRankings;

    public DashboardStatsResponse getSummary() { return summary; }
    public void setSummary(DashboardStatsResponse summary) { this.summary = summary; }
    public List<CountItem> getCategoryBreakdown() { return categoryBreakdown; }
    public void setCategoryBreakdown(List<CountItem> categoryBreakdown) { this.categoryBreakdown = categoryBreakdown; }
    public List<CountItem> getVillageBreakdown() { return villageBreakdown; }
    public void setVillageBreakdown(List<CountItem> villageBreakdown) { this.villageBreakdown = villageBreakdown; }
    public List<CountItem> getStatusBreakdown() { return statusBreakdown; }
    public void setStatusBreakdown(List<CountItem> statusBreakdown) { this.statusBreakdown = statusBreakdown; }
    public long getTotalFeedbackCount() { return totalFeedbackCount; }
    public void setTotalFeedbackCount(long totalFeedbackCount) { this.totalFeedbackCount = totalFeedbackCount; }
    public double getAverageRating() { return averageRating; }
    public void setAverageRating(double averageRating) { this.averageRating = averageRating; }
    public List<FeedbackResponse> getRecentFeedback() { return recentFeedback; }
    public void setRecentFeedback(List<FeedbackResponse> recentFeedback) { this.recentFeedback = recentFeedback; }
    public List<PanchayatRankingResponse> getPanchayatRankings() { return panchayatRankings; }
    public void setPanchayatRankings(List<PanchayatRankingResponse> panchayatRankings) { this.panchayatRankings = panchayatRankings; }
}
