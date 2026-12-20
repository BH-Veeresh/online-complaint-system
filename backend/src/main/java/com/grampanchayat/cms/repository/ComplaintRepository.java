package com.grampanchayat.cms.repository;

import com.grampanchayat.cms.entity.Complaint;
import com.grampanchayat.cms.entity.ComplaintStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    Optional<Complaint> findByComplaintCodeIgnoreCase(String complaintCode);

    boolean existsByComplaintCodeIgnoreCase(String complaintCode);

    List<Complaint> findByCitizenIdOrderBySubmittedAtDesc(Long citizenId);

    long countByCitizenId(Long citizenId);

    long countByCitizenIdAndStatus(Long citizenId, ComplaintStatus status);

    long countByCitizenIdAndStatusIn(Long citizenId, Collection<ComplaintStatus> statuses);

    long countByStatus(ComplaintStatus status);

    long countByStatusIn(Collection<ComplaintStatus> statuses);

    long countByPanchayatId(Long panchayatId);

    long countByPanchayatIdAndStatus(Long panchayatId, ComplaintStatus status);

    long countByPanchayatIdAndStatusIn(Long panchayatId, Collection<ComplaintStatus> statuses);

    List<Complaint> findAllByOrderBySubmittedAtDesc();

    List<Complaint> findByPanchayatIdOrderBySubmittedAtDesc(Long panchayatId);

    @Query("""
        SELECT c FROM Complaint c
        WHERE (:panchayatId IS NULL OR c.panchayat.id = :panchayatId)
          AND (:search IS NULL OR LOWER(c.complaintCode) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(c.title) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:categoryId IS NULL OR c.category.id = :categoryId)
          AND (:village IS NULL OR LOWER(c.villageName) = LOWER(:village))
          AND (:status IS NULL OR c.status = :status)
        ORDER BY c.submittedAt DESC
    """)
    List<Complaint> searchComplaintsByPanchayat(
        @Param("panchayatId") Long panchayatId,
        @Param("search") String search,
        @Param("categoryId") Long categoryId,
        @Param("village") String village,
        @Param("status") ComplaintStatus status
    );

    @Query("SELECT DISTINCT c.villageName FROM Complaint c WHERE c.panchayat.id = :panchayatId ORDER BY c.villageName ASC")
    List<String> findDistinctVillagesByPanchayatId(@Param("panchayatId") Long panchayatId);

    @Query("SELECT DISTINCT c.villageName FROM Complaint c ORDER BY c.villageName ASC")
    List<String> findDistinctVillages();

    @Query("SELECT c.category.name, COUNT(c) FROM Complaint c WHERE c.panchayat.id = :panchayatId GROUP BY c.category.id, c.category.name ORDER BY COUNT(c) DESC")
    List<Object[]> countGroupByCategoryByPanchayat(@Param("panchayatId") Long panchayatId);

    @Query("SELECT c.villageName, COUNT(c) FROM Complaint c WHERE c.panchayat.id = :panchayatId GROUP BY c.villageName ORDER BY COUNT(c) DESC")
    List<Object[]> countGroupByVillageByPanchayat(@Param("panchayatId") Long panchayatId);

    @Query("SELECT c.status, COUNT(c) FROM Complaint c WHERE c.panchayat.id = :panchayatId GROUP BY c.status")
    List<Object[]> countGroupByStatusByPanchayat(@Param("panchayatId") Long panchayatId);

    @Query("SELECT c.category.name, COUNT(c) FROM Complaint c GROUP BY c.category.id, c.category.name ORDER BY COUNT(c) DESC")
    List<Object[]> countGroupByCategory();

    @Query("SELECT c.villageName, COUNT(c) FROM Complaint c GROUP BY c.villageName ORDER BY COUNT(c) DESC")
    List<Object[]> countGroupByVillage();

    @Query("SELECT c.status, COUNT(c) FROM Complaint c GROUP BY c.status")
    List<Object[]> countGroupByStatus();
}
