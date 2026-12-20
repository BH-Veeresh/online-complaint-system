package com.grampanchayat.cms.repository;

import com.grampanchayat.cms.entity.Panchayat;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PanchayatRepository extends JpaRepository<Panchayat, Long> {
    List<Panchayat> findByActiveTrueOrderByNameAsc();
    Optional<Panchayat> findByOfficeCodeIgnoreCase(String officeCode);
    boolean existsByOfficeCodeIgnoreCase(String officeCode);
    boolean existsByNameIgnoreCase(String name);
    boolean existsByAddressIgnoreCase(String address);
    boolean existsByContactPhone(String contactPhone);
    boolean existsByContactEmailIgnoreCase(String contactEmail);
}
