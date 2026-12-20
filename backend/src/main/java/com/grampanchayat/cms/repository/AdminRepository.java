package com.grampanchayat.cms.repository;

import com.grampanchayat.cms.entity.Admin;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AdminRepository extends JpaRepository<Admin, Long> {
    Optional<Admin> findByUsernameIgnoreCase(String username);
    Optional<Admin> findByEmailIgnoreCase(String email);
    Optional<Admin> findByPanchayatId(Long panchayatId);
    boolean existsByUsernameIgnoreCase(String username);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByMobileNumber(String mobileNumber);
    boolean existsByPanchayatId(Long panchayatId);
}
