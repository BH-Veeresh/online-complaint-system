package com.grampanchayat.cms.controller;

import com.grampanchayat.cms.dto.*;
import com.grampanchayat.cms.security.AuthenticatedUser;
import com.grampanchayat.cms.service.ComplaintService;
import com.grampanchayat.cms.service.FeedbackService;
import com.grampanchayat.cms.service.NotificationHookService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/citizen")
public class CitizenController {

    private final ComplaintService complaintService;
    private final FeedbackService feedbackService;
    private final NotificationHookService notificationHookService;

    public CitizenController(ComplaintService complaintService,
                             FeedbackService feedbackService,
                             NotificationHookService notificationHookService) {
        this.complaintService = complaintService;
        this.feedbackService = feedbackService;
        this.notificationHookService = notificationHookService;
    }

    @GetMapping("/notifications")
    public ResponseEntity<Map<String, Object>> getNotifications(@AuthenticationPrincipal AuthenticatedUser user) {
        return ResponseEntity.ok(notificationHookService.getCitizenNotifications(user.getId()));
    }

    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<Void> markNotificationRead(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long id) {
        notificationHookService.markAsRead(user.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/notifications/read-all")
    public ResponseEntity<Void> markAllNotificationsRead(@AuthenticationPrincipal AuthenticatedUser user) {
        notificationHookService.markAllAsRead(user.getId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsResponse> getDashboardStats(@AuthenticationPrincipal AuthenticatedUser user) {
        return ResponseEntity.ok(complaintService.getCitizenDashboardStats(user.getId()));
    }

    @GetMapping("/complaints")
    public ResponseEntity<List<ComplaintSummaryResponse>> getMyComplaints(@AuthenticationPrincipal AuthenticatedUser user) {
        return ResponseEntity.ok(complaintService.getCitizenComplaints(user.getId()));
    }

    @PostMapping(value = "/complaints", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ComplaintDetailResponse> submitComplaint(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @ModelAttribute ComplaintCreateRequest request,
            @RequestParam(value = "photo", required = false) MultipartFile photo) {
        ComplaintDetailResponse created = complaintService.createComplaint(user.getId(), request, photo);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/complaints/{complaintCode}")
    public ResponseEntity<ComplaintDetailResponse> getComplaintDetail(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable String complaintCode) {
        return ResponseEntity.ok(complaintService.getCitizenComplaintDetail(user.getId(), complaintCode));
    }

    @PostMapping("/complaints/{complaintCode}/feedback")
    public ResponseEntity<FeedbackResponse> submitFeedback(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable String complaintCode,
            @Valid @RequestBody FeedbackRequest request) {
        FeedbackResponse feedback = feedbackService.submitFeedback(user.getId(), complaintCode, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(feedback);
    }
}
