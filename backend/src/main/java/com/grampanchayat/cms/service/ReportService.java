package com.grampanchayat.cms.service;

import com.grampanchayat.cms.dto.FeedbackResponse;
import com.grampanchayat.cms.dto.ReportResponse;
import com.grampanchayat.cms.entity.ComplaintStatus;
import com.grampanchayat.cms.repository.ComplaintRepository;
import com.grampanchayat.cms.repository.FeedbackRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReportService {

    private final ComplaintRepository complaintRepository;
    private final FeedbackRepository feedbackRepository;
    private final ComplaintService complaintService;
    private final PanchayatService panchayatService;

    public ReportService(ComplaintRepository complaintRepository,
                         FeedbackRepository feedbackRepository,
                         ComplaintService complaintService,
                         PanchayatService panchayatService) {
        this.complaintRepository = complaintRepository;
        this.feedbackRepository = feedbackRepository;
        this.complaintService = complaintService;
        this.panchayatService = panchayatService;
    }

    @Transactional(readOnly = true)
    public ReportResponse generateReport(Long panchayatId) {
        ReportResponse report = new ReportResponse();
        report.setSummary(complaintService.getAdminDashboardStats(panchayatId));

        List<ReportResponse.CountItem> categories = complaintRepository.countGroupByCategoryByPanchayat(panchayatId).stream()
                .map(row -> new ReportResponse.CountItem(String.valueOf(row[0]), ((Number) row[1]).longValue()))
                .toList();
        report.setCategoryBreakdown(categories);

        List<ReportResponse.CountItem> villages = complaintRepository.countGroupByVillageByPanchayat(panchayatId).stream()
                .map(row -> new ReportResponse.CountItem(String.valueOf(row[0]), ((Number) row[1]).longValue()))
                .toList();
        report.setVillageBreakdown(villages);

        List<ReportResponse.CountItem> statuses = complaintRepository.countGroupByStatusByPanchayat(panchayatId).stream()
                .map(row -> {
                    ComplaintStatus st = (ComplaintStatus) row[0];
                    return new ReportResponse.CountItem(st.getLabel(), ((Number) row[1]).longValue());
                })
                .toList();
        report.setStatusBreakdown(statuses);

        long fbCount = feedbackRepository.countByComplaintPanchayatId(panchayatId);
        Double avg = feedbackRepository.findAverageRatingByPanchayatId(panchayatId);
        report.setTotalFeedbackCount(fbCount);
        report.setAverageRating(avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0);

        List<FeedbackResponse> recentFeedback = feedbackRepository.findByComplaintPanchayatIdOrderByCreatedAtDesc(panchayatId).stream()
                .limit(10)
                .map(f -> new FeedbackResponse(
                        f.getId(),
                        f.getComplaint().getComplaintCode(),
                        f.getCitizen().getFullName(),
                        f.getRating(),
                        f.getMessage(),
                        f.getCreatedAt()
                ))
                .toList();
        report.setRecentFeedback(recentFeedback);
        report.setPanchayatRankings(panchayatService.getPanchayatRankings());

        return report;
    }
}
