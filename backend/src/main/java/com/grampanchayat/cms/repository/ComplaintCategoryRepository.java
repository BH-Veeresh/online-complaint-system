package com.grampanchayat.cms.repository;

import com.grampanchayat.cms.entity.ComplaintCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ComplaintCategoryRepository extends JpaRepository<ComplaintCategory, Long> {
    List<ComplaintCategory> findByActiveTrueOrderByIdAsc();
    Optional<ComplaintCategory> findByNameIgnoreCase(String name);
}
