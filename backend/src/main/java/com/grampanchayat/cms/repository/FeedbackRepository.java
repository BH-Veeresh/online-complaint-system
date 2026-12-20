package com.grampanchayat.cms.repository;

import com.grampanchayat.cms.entity.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface FeedbackRepository extends JpaRepository<Feedback, Long> {
    Optional<Feedback> findByComplaintId(Long complaintId);
    boolean existsByComplaintId(Long complaintId);
    List<Feedback> findAllByOrderByCreatedAtDesc();
    List<Feedback> findByComplaintPanchayatIdOrderByCreatedAtDesc(Long panchayatId);
    long countByComplaintPanchayatId(Long panchayatId);

    @Query("SELECT AVG(f.rating) FROM Feedback f")
    Double findAverageRating();

    @Query("SELECT AVG(f.rating) FROM Feedback f WHERE f.complaint.panchayat.id = :panchayatId")
    Double findAverageRatingByPanchayatId(@Param("panchayatId") Long panchayatId);
}
