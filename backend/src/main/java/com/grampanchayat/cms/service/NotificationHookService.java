package com.grampanchayat.cms.service;

import com.grampanchayat.cms.config.FutureScopeProperties;
import com.grampanchayat.cms.dto.NotificationResponse;
import com.grampanchayat.cms.entity.Complaint;
import com.grampanchayat.cms.entity.ComplaintStatus;
import com.grampanchayat.cms.entity.Notification;
import com.grampanchayat.cms.exception.ForbiddenException;
import com.grampanchayat.cms.exception.ResourceNotFoundException;
import com.grampanchayat.cms.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class NotificationHookService {

    private static final Logger log = LoggerFactory.getLogger(NotificationHookService.class);

    private final FutureScopeProperties futureScopeProperties;
    private final NotificationRepository notificationRepository;

    public NotificationHookService(FutureScopeProperties futureScopeProperties,
                                   NotificationRepository notificationRepository) {
        this.futureScopeProperties = futureScopeProperties;
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public void notifyCitizenOnComplaintAccepted(Complaint complaint) {
        String message = "Your application number : " + complaint.getComplaintCode()
                + " is submitted. Thank you for your step, we sincerely consider your complaint. Thank you!";
        String title = "Application Accepted (" + complaint.getComplaintCode() + ")";

        Notification notification = new Notification();
        notification.setCitizen(complaint.getCitizen());
        notification.setComplaintCode(complaint.getComplaintCode());
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setRead(false);
        notificationRepository.save(notification);

        log.info("[Citizen Notification] Sent acceptance notification to {} for complaint {}",
                complaint.getCitizen().getMobileNumber(), complaint.getComplaintCode());
    }

    @Transactional
    public void onComplaintStatusChanged(Complaint complaint, String remarks) {
        if (complaint.getStatus() == ComplaintStatus.RESOLVED) {
            String message = "Your application number : " + complaint.getComplaintCode()
                    + " has been Resolved. " + (remarks != null ? remarks : "");
            String title = "Complaint Resolved (" + complaint.getComplaintCode() + ")";

            Notification notification = new Notification();
            notification.setCitizen(complaint.getCitizen());
            notification.setComplaintCode(complaint.getComplaintCode());
            notification.setTitle(title);
            notification.setMessage(message);
            notification.setRead(false);
            notificationRepository.save(notification);
        }

        if (futureScopeProperties.isSmsAlertsEnabled() || futureScopeProperties.isEmailAlertsEnabled()) {
            log.info("[Future Notification Hook] Would notify citizen {} for complaint {} -> {}",
                    complaint.getCitizen().getMobileNumber(),
                    complaint.getComplaintCode(),
                    complaint.getStatus());
        }
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getCitizenNotifications(Long citizenId) {
        List<NotificationResponse> list = notificationRepository.findByCitizenIdOrderByCreatedAtDesc(citizenId)
                .stream()
                .map(n -> new NotificationResponse(
                        n.getId(), n.getComplaintCode(), n.getTitle(), n.getMessage(),
                        n.isRead(), n.getCreatedAt()))
                .toList();
        long unreadCount = notificationRepository.countByCitizenIdAndReadFalse(citizenId);
        return Map.of(
                "unreadCount", unreadCount,
                "notifications", list
        );
    }

    @Transactional
    public void markAsRead(Long citizenId, Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found."));
        if (!notification.getCitizen().getId().equals(citizenId)) {
            throw new ForbiddenException("You are not authorized to update this notification.");
        }
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(Long citizenId) {
        List<Notification> items = notificationRepository.findByCitizenIdOrderByCreatedAtDesc(citizenId);
        for (Notification item : items) {
            if (!item.isRead()) {
                item.setRead(true);
            }
        }
        notificationRepository.saveAll(items);
    }
}
