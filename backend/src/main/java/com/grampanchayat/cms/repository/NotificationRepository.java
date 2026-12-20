package com.grampanchayat.cms.repository;

import com.grampanchayat.cms.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByCitizenIdOrderByCreatedAtDesc(Long citizenId);
    long countByCitizenIdAndReadFalse(Long citizenId);
}
