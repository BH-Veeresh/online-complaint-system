package com.grampanchayat.cms.controller;

import com.grampanchayat.cms.dto.DashboardStatsResponse;
import com.grampanchayat.cms.dto.PanchayatRankingResponse;
import com.grampanchayat.cms.dto.PanchayatSummaryResponse;
import com.grampanchayat.cms.dto.PublicTrackResponse;
import com.grampanchayat.cms.entity.ComplaintCategory;
import com.grampanchayat.cms.repository.AdminRepository;
import com.grampanchayat.cms.repository.CitizenRepository;
import com.grampanchayat.cms.repository.ComplaintCategoryRepository;
import com.grampanchayat.cms.repository.PanchayatRepository;
import com.grampanchayat.cms.service.ComplaintService;
import com.grampanchayat.cms.service.PanchayatService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/public")
public class PublicController {

    private final ComplaintCategoryRepository categoryRepository;
    private final ComplaintService complaintService;
    private final PanchayatService panchayatService;
    private final PanchayatRepository panchayatRepository;
    private final CitizenRepository citizenRepository;
    private final AdminRepository adminRepository;

    public PublicController(ComplaintCategoryRepository categoryRepository,
                            ComplaintService complaintService,
                            PanchayatService panchayatService,
                            PanchayatRepository panchayatRepository,
                            CitizenRepository citizenRepository,
                            AdminRepository adminRepository) {
        this.categoryRepository = categoryRepository;
        this.complaintService = complaintService;
        this.panchayatService = panchayatService;
        this.panchayatRepository = panchayatRepository;
        this.citizenRepository = citizenRepository;
        this.adminRepository = adminRepository;
    }

    @GetMapping("/categories")
    public ResponseEntity<List<ComplaintCategory>> getCategories() {
        return ResponseEntity.ok(categoryRepository.findByActiveTrueOrderByIdAsc());
    }

    @GetMapping("/panchayats")
    public ResponseEntity<List<PanchayatSummaryResponse>> getPanchayats() {
        return ResponseEntity.ok(panchayatService.getActivePanchayats());
    }

    @GetMapping("/panchayats/rankings")
    public ResponseEntity<List<PanchayatRankingResponse>> getPanchayatRankings() {
        return ResponseEntity.ok(panchayatService.getPanchayatRankings());
    }

    @GetMapping("/check-citizen")
    public ResponseEntity<Map<String, Boolean>> checkCitizenDuplicates(
            @RequestParam(value = "email", required = false) String email,
            @RequestParam(value = "mobileNumber", required = false) String mobileNumber) {
        String cleanEmail = email != null ? email.trim().toLowerCase() : "";
        String cleanMobile = mobileNumber != null ? mobileNumber.trim() : "";

        boolean emailExists = !cleanEmail.isBlank() && citizenRepository.existsByEmailIgnoreCase(cleanEmail);
        boolean mobileExists = !cleanMobile.isBlank() && citizenRepository.existsByMobileNumber(cleanMobile);

        return ResponseEntity.ok(Map.of(
                "emailExists", emailExists,
                "mobileExists", mobileExists
        ));
    }

    @GetMapping("/check-admin")
    public ResponseEntity<Map<String, Boolean>> checkAdminDuplicates(
            @RequestParam(value = "username", required = false) String username,
            @RequestParam(value = "email", required = false) String email,
            @RequestParam(value = "mobileNumber", required = false) String mobileNumber,
            @RequestParam(value = "panchayatId", required = false) Long panchayatId,
            @RequestParam(value = "officeAddress", required = false) String officeAddress) {
        String cleanUsername = username != null ? username.trim() : "";
        String cleanEmail = email != null ? email.trim().toLowerCase() : "";
        String cleanMobile = mobileNumber != null ? mobileNumber.trim() : "";
        String cleanAddress = officeAddress != null ? officeAddress.trim() : "";

        boolean usernameExists = !cleanUsername.isBlank() && adminRepository.existsByUsernameIgnoreCase(cleanUsername);
        boolean emailExists = !cleanEmail.isBlank()
                && (adminRepository.existsByEmailIgnoreCase(cleanEmail)
                    || panchayatRepository.existsByContactEmailIgnoreCase(cleanEmail));
        boolean mobileExists = !cleanMobile.isBlank()
                && (adminRepository.existsByMobileNumber(cleanMobile)
                    || panchayatRepository.existsByContactPhone(cleanMobile));
        boolean officeHasAdmin = panchayatId != null && adminRepository.existsByPanchayatId(panchayatId);
        boolean officeAddressExists = !cleanAddress.isBlank() && panchayatRepository.existsByAddressIgnoreCase(cleanAddress);

        return ResponseEntity.ok(Map.of(
                "usernameExists", usernameExists,
                "emailExists", emailExists,
                "mobileExists", mobileExists,
                "officeHasAdmin", officeHasAdmin,
                "officeAddressExists", officeAddressExists
        ));
    }

    @GetMapping("/complaints/track")
    public ResponseEntity<PublicTrackResponse> trackComplaint(@RequestParam("complaintId") String complaintId) {
        return ResponseEntity.ok(complaintService.trackPublicComplaint(complaintId));
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> getPublicStats() {
        return ResponseEntity.ok(complaintService.getGlobalPublicStats());
    }
}
