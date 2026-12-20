package com.grampanchayat.cms.repository;

import com.grampanchayat.cms.entity.Official;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OfficialRepository extends JpaRepository<Official, Long> {
    List<Official> findByActiveTrueOrderByFullNameAsc();
    List<Official> findByDepartmentIdAndActiveTrueOrderByFullNameAsc(Long departmentId);
    boolean existsByMobileNumber(String mobileNumber);
    boolean existsByEmailIgnoreCase(String email);
}
