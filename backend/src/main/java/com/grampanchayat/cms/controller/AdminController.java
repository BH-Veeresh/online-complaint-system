package com.grampanchayat.cms.controller;

import com.grampanchayat.cms.dto.*;
import com.grampanchayat.cms.entity.ComplaintStatus;
import com.grampanchayat.cms.entity.Department;
import com.grampanchayat.cms.entity.Official;
import com.grampanchayat.cms.exception.BadRequestException;
import com.grampanchayat.cms.exception.ConflictException;
import com.grampanchayat.cms.repository.DepartmentRepository;
import com.grampanchayat.cms.repository.OfficialRepository;
import com.grampanchayat.cms.security.AuthenticatedUser;
import com.grampanchayat.cms.service.ComplaintService;
import com.grampanchayat.cms.service.PanchayatService;
import com.grampanchayat.cms.service.ReportService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final ComplaintService complaintService;
    private final ReportService reportService;
    private final PanchayatService panchayatService;
    private final DepartmentRepository departmentRepository;
    private final OfficialRepository officialRepository;

    public AdminController(ComplaintService complaintService,
                           ReportService reportService,
                           PanchayatService panchayatService,
                           DepartmentRepository departmentRepository,
                           OfficialRepository officialRepository) {
        this.complaintService = complaintService;
        this.reportService = reportService;
        this.panchayatService = panchayatService;
        this.departmentRepository = departmentRepository;
        this.officialRepository = officialRepository;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsResponse> getDashboardStats(
            @AuthenticationPrincipal AuthenticatedUser admin) {
        return ResponseEntity.ok(complaintService.getAdminDashboardStats(admin.getPanchayatId()));
    }

    @GetMapping("/complaints")
    public ResponseEntity<List<ComplaintSummaryResponse>> listComplaints(
            @AuthenticationPrincipal AuthenticatedUser admin,
            @RequestParam(value = "search", required = false) String search,
            @RequestParam(value = "categoryId", required = false) Long categoryId,
            @RequestParam(value = "village", required = false) String village,
            @RequestParam(value = "status", required = false) ComplaintStatus status) {
        return ResponseEntity.ok(complaintService.searchAdminComplaints(
                admin.getPanchayatId(), search, categoryId, village, status));
    }

    @GetMapping("/complaints/{complaintCode}")
    public ResponseEntity<ComplaintDetailResponse> getComplaintDetail(
            @AuthenticationPrincipal AuthenticatedUser admin,
            @PathVariable String complaintCode) {
        return ResponseEntity.ok(complaintService.getAdminComplaintDetail(admin.getPanchayatId(), complaintCode));
    }

    @PutMapping("/complaints/{complaintCode}/verify")
    public ResponseEntity<ComplaintDetailResponse> verifyComplaint(
            @AuthenticationPrincipal AuthenticatedUser admin,
            @PathVariable String complaintCode,
            @RequestBody Map<String, Object> body) {
        Object acceptedObj = body.get("accepted");
        if (acceptedObj == null) {
            throw new BadRequestException("Specify whether the complaint is accepted or rejected.");
        }
        boolean accepted = Boolean.parseBoolean(String.valueOf(acceptedObj));
        String remarks = body.get("remarks") != null ? String.valueOf(body.get("remarks")) : null;
        return ResponseEntity.ok(complaintService.verifyComplaint(
                admin.getPanchayatId(), complaintCode, accepted, remarks, admin.getFullName()));
    }

    @PutMapping("/complaints/{complaintCode}/assign")
    public ResponseEntity<ComplaintDetailResponse> assignComplaint(
            @AuthenticationPrincipal AuthenticatedUser admin,
            @PathVariable String complaintCode,
            @Valid @RequestBody AdminActionRequest request) {
        return ResponseEntity.ok(complaintService.assignDepartmentAndOfficial(
                admin.getPanchayatId(), complaintCode, request, admin.getFullName()));
    }

    @PutMapping("/complaints/{complaintCode}/status")
    public ResponseEntity<ComplaintDetailResponse> updateStatus(
            @AuthenticationPrincipal AuthenticatedUser admin,
            @PathVariable String complaintCode,
            @Valid @RequestBody AdminActionRequest request) {
        return ResponseEntity.ok(complaintService.updateComplaintAction(
                admin.getPanchayatId(), complaintCode, request, admin.getFullName()));
    }

    @PostMapping(value = "/complaints/{complaintCode}/resolve", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ComplaintDetailResponse> resolveWithPhoto(
            @AuthenticationPrincipal AuthenticatedUser admin,
            @PathVariable String complaintCode,
            @RequestParam("resolutionRemarks") String resolutionRemarks,
            @RequestParam(value = "photo", required = false) MultipartFile photo) {
        return ResponseEntity.ok(complaintService.resolveComplaintWithPhoto(
                admin.getPanchayatId(), complaintCode, resolutionRemarks, photo, admin.getFullName()));
    }

    @PostMapping(value = "/complaints/{complaintCode}/resolved-photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ComplaintDetailResponse> uploadResolvedPhoto(
            @AuthenticationPrincipal AuthenticatedUser admin,
            @PathVariable String complaintCode,
            @RequestParam("photo") MultipartFile photo) {
        return ResponseEntity.ok(complaintService.uploadResolvedPhoto(
                admin.getPanchayatId(), complaintCode, photo, admin.getFullName()));
    }

    @GetMapping("/villages")
    public ResponseEntity<List<String>> getVillages(@AuthenticationPrincipal AuthenticatedUser admin) {
        return ResponseEntity.ok(complaintService.getDistinctVillages(admin.getPanchayatId()));
    }

    @GetMapping("/panchayats")
    public ResponseEntity<List<PanchayatRankingResponse>> getPanchayats() {
        return ResponseEntity.ok(panchayatService.getPanchayatRankings());
    }

    @PostMapping("/panchayats")
    public ResponseEntity<PanchayatSummaryResponse> createPanchayat(@Valid @RequestBody PanchayatRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(panchayatService.createPanchayatWithAdmin(request));
    }

    @GetMapping("/departments")
    public ResponseEntity<List<Department>> getDepartments() {
        return ResponseEntity.ok(departmentRepository.findAllByOrderByNameAsc());
    }

    @PostMapping("/departments")
    public ResponseEntity<Department> createDepartment(@Valid @RequestBody DepartmentRequest request) {
        if (departmentRepository.existsByNameIgnoreCase(request.getName().trim())) {
            throw new ConflictException("A department with this name already exists.");
        }
        Department dept = new Department();
        dept.setName(request.getName().trim());
        dept.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        dept.setContactEmail(request.getContactEmail() != null ? request.getContactEmail().trim() : null);
        dept.setContactPhone(request.getContactPhone() != null ? request.getContactPhone().trim() : null);
        return ResponseEntity.status(HttpStatus.CREATED).body(departmentRepository.save(dept));
    }

    @GetMapping("/officials")
    public ResponseEntity<List<Official>> getOfficials(
            @RequestParam(value = "departmentId", required = false) Long departmentId) {
        if (departmentId != null) {
            return ResponseEntity.ok(officialRepository.findByDepartmentIdAndActiveTrueOrderByFullNameAsc(departmentId));
        }
        return ResponseEntity.ok(officialRepository.findByActiveTrueOrderByFullNameAsc());
    }

    @PostMapping("/officials")
    public ResponseEntity<Official> createOfficial(@Valid @RequestBody OfficialRequest request) {
        Department dept = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new BadRequestException("Selected department does not exist."));
        String mobile = request.getMobileNumber().trim();
        String email = request.getEmail() != null && !request.getEmail().isBlank()
                ? request.getEmail().trim().toLowerCase() : null;
        if (officialRepository.existsByMobileNumber(mobile)) {
            throw new ConflictException("An official with this mobile number already exists.");
        }
        if (email != null && officialRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An official with this email address already exists.");
        }
        Official official = new Official();
        official.setFullName(request.getFullName().trim());
        official.setDesignation(request.getDesignation().trim());
        official.setMobileNumber(mobile);
        official.setEmail(email);
        official.setDepartment(dept);
        official.setActive(true);
        return ResponseEntity.status(HttpStatus.CREATED).body(officialRepository.save(official));
    }

    @PostMapping("/officials/bulk")
    @Transactional
    public ResponseEntity<List<Official>> createOfficialsBulk(@Valid @RequestBody BulkOfficialRequest request) {
        Department dept = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new BadRequestException("Selected department does not exist."));

        Set<String> batchMobiles = new HashSet<>();
        Set<String> batchEmails = new HashSet<>();
        List<Official> toSave = new ArrayList<>();

        for (int i = 0; i < request.getOfficials().size(); i++) {
            BulkOfficialRequest.OfficialItem item = request.getOfficials().get(i);
            int rowNum = i + 1;
            String mobile = item.getMobileNumber().trim();
            String email = item.getEmail() != null && !item.getEmail().isBlank()
                    ? item.getEmail().trim().toLowerCase() : null;

            if (!batchMobiles.add(mobile)) {
                throw new ConflictException("Official #" + rowNum + ": Duplicate mobile number \"" + mobile + "\" in submission.");
            }
            if (officialRepository.existsByMobileNumber(mobile)) {
                throw new ConflictException("Official #" + rowNum + ": Mobile number \"" + mobile + "\" already exists.");
            }
            if (email != null) {
                if (!batchEmails.add(email)) {
                    throw new ConflictException("Official #" + rowNum + ": Duplicate email \"" + email + "\" in submission.");
                }
                if (officialRepository.existsByEmailIgnoreCase(email)) {
                    throw new ConflictException("Official #" + rowNum + ": Email \"" + email + "\" already exists.");
                }
            }

            Official official = new Official();
            official.setFullName(item.getFullName().trim());
            official.setDesignation(item.getDesignation().trim());
            official.setMobileNumber(mobile);
            official.setEmail(email);
            official.setDepartment(dept);
            official.setActive(true);
            toSave.add(official);
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(officialRepository.saveAll(toSave));
    }

    @GetMapping("/reports")
    public ResponseEntity<ReportResponse> getReports(@AuthenticationPrincipal AuthenticatedUser admin) {
        return ResponseEntity.ok(reportService.generateReport(admin.getPanchayatId()));
    }
}
