package com.grampanchayat.cms.service;

import com.grampanchayat.cms.dto.*;
import com.grampanchayat.cms.entity.*;
import com.grampanchayat.cms.exception.BadRequestException;
import com.grampanchayat.cms.exception.ForbiddenException;
import com.grampanchayat.cms.exception.ResourceNotFoundException;
import com.grampanchayat.cms.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.time.Year;
import java.util.List;

@Service
public class ComplaintService {

    private static final List<ComplaintStatus> PENDING_STATUSES = List.of(
            ComplaintStatus.SUBMITTED,
            ComplaintStatus.VERIFIED,
            ComplaintStatus.ASSIGNED,
            ComplaintStatus.IN_PROGRESS
    );

    private final ComplaintRepository complaintRepository;
    private final CitizenRepository citizenRepository;
    private final PanchayatRepository panchayatRepository;
    private final ComplaintCategoryRepository categoryRepository;
    private final DepartmentRepository departmentRepository;
    private final OfficialRepository officialRepository;
    private final ComplaintStatusHistoryRepository historyRepository;
    private final FeedbackRepository feedbackRepository;
    private final FileStorageService fileStorageService;
    private final NotificationHookService notificationHookService;

    public ComplaintService(ComplaintRepository complaintRepository,
                            CitizenRepository citizenRepository,
                            PanchayatRepository panchayatRepository,
                            ComplaintCategoryRepository categoryRepository,
                            DepartmentRepository departmentRepository,
                            OfficialRepository officialRepository,
                            ComplaintStatusHistoryRepository historyRepository,
                            FeedbackRepository feedbackRepository,
                            FileStorageService fileStorageService,
                            NotificationHookService notificationHookService) {
        this.complaintRepository = complaintRepository;
        this.citizenRepository = citizenRepository;
        this.panchayatRepository = panchayatRepository;
        this.categoryRepository = categoryRepository;
        this.departmentRepository = departmentRepository;
        this.officialRepository = officialRepository;
        this.historyRepository = historyRepository;
        this.feedbackRepository = feedbackRepository;
        this.fileStorageService = fileStorageService;
        this.notificationHookService = notificationHookService;
    }

    @Transactional
    public ComplaintDetailResponse createComplaint(Long citizenId, ComplaintCreateRequest request, MultipartFile photo) {
        Citizen citizen = citizenRepository.findById(citizenId)
                .orElseThrow(() -> new ResourceNotFoundException("Citizen account not found."));
        Panchayat panchayat = panchayatRepository.findById(request.getPanchayatId())
                .orElseThrow(() -> new BadRequestException("Selected Gram Panchayat office does not exist."));
        ComplaintCategory category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new BadRequestException("Selected complaint category does not exist."));
        if (photo == null || photo.isEmpty()) {
            throw new BadRequestException("Supporting photograph is required to submit a complaint.");
        }

        String storedImage = fileStorageService.storeComplaintPhoto(photo);

        Complaint complaint = new Complaint();
        complaint.setComplaintCode(generateUniqueComplaintCode());
        complaint.setCitizen(citizen);
        complaint.setPanchayat(panchayat);
        complaint.setCategory(category);
        complaint.setTitle(request.getTitle().trim());
        complaint.setDescription(request.getDescription().trim());
        complaint.setVillageName(request.getVillageName().trim());
        complaint.setLocationDetails(request.getLocationDetails().trim());
        complaint.setLatitude(request.getLatitude());
        complaint.setLongitude(request.getLongitude());
        complaint.setImagePath(storedImage);
        complaint.setStatus(ComplaintStatus.SUBMITTED);

        complaint = complaintRepository.save(complaint);
        recordHistory(complaint, ComplaintStatus.SUBMITTED, "Complaint submitted by citizen.", UserRole.CITIZEN, citizen.getFullName());
        notificationHookService.onComplaintStatusChanged(complaint, "Complaint submitted.");

        return toDetailResponse(complaint);
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getCitizenDashboardStats(Long citizenId) {
        long total = complaintRepository.countByCitizenId(citizenId);
        long submitted = complaintRepository.countByCitizenIdAndStatus(citizenId, ComplaintStatus.SUBMITTED);
        long pending = complaintRepository.countByCitizenIdAndStatusIn(citizenId, PENDING_STATUSES);
        long inProgress = complaintRepository.countByCitizenIdAndStatus(citizenId, ComplaintStatus.IN_PROGRESS);
        long resolved = complaintRepository.countByCitizenIdAndStatus(citizenId, ComplaintStatus.RESOLVED);
        long rejected = complaintRepository.countByCitizenIdAndStatus(citizenId, ComplaintStatus.REJECTED);
        return new DashboardStatsResponse(total, submitted, pending, inProgress, resolved, rejected);
    }

    @Transactional(readOnly = true)
    public List<ComplaintSummaryResponse> getCitizenComplaints(Long citizenId) {
        return complaintRepository.findByCitizenIdOrderBySubmittedAtDesc(citizenId)
                .stream()
                .map(this::toSummaryResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ComplaintDetailResponse getCitizenComplaintDetail(Long citizenId, String complaintCode) {
        Complaint complaint = findByCodeOrThrow(complaintCode);
        if (!complaint.getCitizen().getId().equals(citizenId)) {
            throw new ForbiddenException("You are not authorized to view this complaint.");
        }
        return toDetailResponse(complaint);
    }

    @Transactional(readOnly = true)
    public PublicTrackResponse trackPublicComplaint(String complaintCode) {
        if (complaintCode == null || complaintCode.isBlank()) {
            throw new BadRequestException("Complaint ID is required.");
        }
        Complaint complaint = findByCodeOrThrow(complaintCode.trim());
        PublicTrackResponse res = new PublicTrackResponse();
        res.setComplaintCode(complaint.getComplaintCode());
        if (complaint.getPanchayat() != null) {
            res.setPanchayatId(complaint.getPanchayat().getId());
            res.setPanchayatCode(complaint.getPanchayat().getOfficeCode());
            res.setPanchayatName(complaint.getPanchayat().getName());
        }
        res.setTitle(complaint.getTitle());
        res.setCategoryName(complaint.getCategory().getName());
        res.setVillageName(complaint.getVillageName());
        res.setStatus(complaint.getStatus());
        res.setDepartmentName(complaint.getDepartment() != null ? complaint.getDepartment().getName() : null);
        res.setOfficialName(complaint.getOfficial() != null ? complaint.getOfficial().getFullName() : null);
        res.setAdminRemarks(complaint.getAdminRemarks());
        res.setResolutionRemarks(complaint.getResolutionRemarks());
        res.setSubmittedAt(complaint.getSubmittedAt());
        res.setResolvedAt(complaint.getResolvedAt());
        res.setStatusHistory(getHistoryResponses(complaint.getId()));
        return res;
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getGlobalPublicStats() {
        long total = complaintRepository.count();
        long newCount = complaintRepository.countByStatus(ComplaintStatus.SUBMITTED);
        long pending = complaintRepository.countByStatusIn(PENDING_STATUSES);
        long inProgress = complaintRepository.countByStatus(ComplaintStatus.IN_PROGRESS);
        long resolved = complaintRepository.countByStatus(ComplaintStatus.RESOLVED);
        long rejected = complaintRepository.countByStatus(ComplaintStatus.REJECTED);
        long totalPanchayats = panchayatRepository.count();
        return new DashboardStatsResponse(total, newCount, pending, inProgress, resolved, rejected, totalPanchayats);
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getAdminDashboardStats(Long panchayatId) {
        if (panchayatId == null) {
            throw new ForbiddenException("Admin office scope is missing from authentication context.");
        }
        long total = complaintRepository.countByPanchayatId(panchayatId);
        long newCount = complaintRepository.countByPanchayatIdAndStatus(panchayatId, ComplaintStatus.SUBMITTED);
        long pending = complaintRepository.countByPanchayatIdAndStatusIn(panchayatId, PENDING_STATUSES);
        long inProgress = complaintRepository.countByPanchayatIdAndStatus(panchayatId, ComplaintStatus.IN_PROGRESS);
        long resolved = complaintRepository.countByPanchayatIdAndStatus(panchayatId, ComplaintStatus.RESOLVED);
        long rejected = complaintRepository.countByPanchayatIdAndStatus(panchayatId, ComplaintStatus.REJECTED);
        return new DashboardStatsResponse(total, newCount, pending, inProgress, resolved, rejected);
    }

    @Transactional(readOnly = true)
    public List<ComplaintSummaryResponse> searchAdminComplaints(Long panchayatId, String search, Long categoryId, String village, ComplaintStatus status) {
        if (panchayatId == null) {
            throw new ForbiddenException("Admin office scope is missing from authentication context.");
        }
        String cleanSearch = (search == null || search.isBlank()) ? null : search.trim();
        String cleanVillage = (village == null || village.isBlank()) ? null : village.trim();
        return complaintRepository.searchComplaintsByPanchayat(panchayatId, cleanSearch, categoryId, cleanVillage, status)
                .stream()
                .map(this::toSummaryResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ComplaintDetailResponse getAdminComplaintDetail(Long panchayatId, String complaintCode) {
        return toDetailResponse(findAdminComplaintOrThrow(panchayatId, complaintCode));
    }

    @Transactional
    public ComplaintDetailResponse verifyComplaint(Long panchayatId, String complaintCode, boolean accepted, String remarks, String adminName) {
        Complaint complaint = findAdminComplaintOrThrow(panchayatId, complaintCode);
        if (!accepted && (remarks == null || remarks.isBlank())) {
            throw new BadRequestException("Remarks are required when rejecting a complaint.");
        }
        ComplaintStatus targetStatus = accepted ? ComplaintStatus.VERIFIED : ComplaintStatus.REJECTED;
        complaint.setStatus(targetStatus);
        if (remarks != null && !remarks.isBlank()) {
            complaint.setAdminRemarks(remarks.trim());
        }
        complaint = complaintRepository.save(complaint);
        String historyNote = (remarks != null && !remarks.isBlank())
                ? remarks.trim()
                : (accepted ? "Complaint details and location verified." : "Complaint rejected.");
        recordHistory(complaint, targetStatus, historyNote, UserRole.ADMIN, adminName);
        if (accepted) {
            notificationHookService.notifyCitizenOnComplaintAccepted(complaint);
        }
        notificationHookService.onComplaintStatusChanged(complaint, historyNote);
        return toDetailResponse(complaint);
    }

    @Transactional
    public ComplaintDetailResponse assignDepartmentAndOfficial(Long panchayatId, String complaintCode, AdminActionRequest request, String adminName) {
        Complaint complaint = findAdminComplaintOrThrow(panchayatId, complaintCode);
        if (complaint.getStatus() == ComplaintStatus.SUBMITTED) {
            throw new BadRequestException("Please verify the complaint details in Step 1 before assigning a department and official.");
        }
        if (complaint.getStatus() == ComplaintStatus.REJECTED || complaint.getStatus() == ComplaintStatus.RESOLVED) {
            throw new BadRequestException("Cannot reassign a complaint that is already " + complaint.getStatus().getLabel() + ".");
        }

        Department department = null;
        if (request.getDepartmentId() != null) {
            department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new BadRequestException("Selected department not found."));
            complaint.setDepartment(department);
        }

        Official official = null;
        if (request.getOfficialId() != null) {
            official = officialRepository.findById(request.getOfficialId())
                    .orElseThrow(() -> new BadRequestException("Selected official not found."));
            if (department != null && !official.getDepartment().getId().equals(department.getId())) {
                throw new BadRequestException("Selected official does not belong to the chosen department.");
            }
            if (department == null) {
                complaint.setDepartment(official.getDepartment());
            }
            complaint.setOfficial(official);
        } else if (request.getDepartmentId() != null && complaint.getOfficial() != null
                && !complaint.getOfficial().getDepartment().getId().equals(request.getDepartmentId())) {
            // Clear mismatched official when department changes without selecting a new official
            complaint.setOfficial(null);
        }

        if (complaint.getDepartment() == null && complaint.getOfficial() == null) {
            throw new BadRequestException("Select a department or responsible official to assign.");
        }

        if (request.getRemarks() != null && !request.getRemarks().isBlank()) {
            complaint.setAdminRemarks(request.getRemarks().trim());
        }

        if (complaint.getStatus() == ComplaintStatus.SUBMITTED || complaint.getStatus() == ComplaintStatus.VERIFIED) {
            complaint.setStatus(ComplaintStatus.ASSIGNED);
        }

        complaint = complaintRepository.save(complaint);
        StringBuilder note = new StringBuilder();
        if (complaint.getDepartment() != null) {
            note.append("Assigned to ").append(complaint.getDepartment().getName());
        }
        if (complaint.getOfficial() != null) {
            if (!note.isEmpty()) note.append(" | ");
            note.append("Forwarded to ").append(complaint.getOfficial().getFullName())
                .append(" (").append(complaint.getOfficial().getDesignation()).append(")");
        }
        if (request.getRemarks() != null && !request.getRemarks().isBlank()) {
            note.append(". Remarks: ").append(request.getRemarks().trim());
        }

        recordHistory(complaint, complaint.getStatus(), note.toString(), UserRole.ADMIN, adminName);
        notificationHookService.onComplaintStatusChanged(complaint, note.toString());
        return toDetailResponse(complaint);
    }

    @Transactional
    public ComplaintDetailResponse updateComplaintAction(Long panchayatId, String complaintCode, AdminActionRequest request, String adminName) {
        Complaint complaint = findAdminComplaintOrThrow(panchayatId, complaintCode);
        if (complaint.getStatus() == ComplaintStatus.SUBMITTED) {
            throw new BadRequestException("Please verify the complaint details in Step 1 before updating the status.");
        }
        if (complaint.getStatus() == ComplaintStatus.REJECTED) {
            throw new BadRequestException("This complaint was rejected in Step 1. Re-verify and accept it before updating status.");
        }
        boolean hasAssignment = complaint.getDepartment() != null || complaint.getOfficial() != null
                || request.getDepartmentId() != null || request.getOfficialId() != null;
        if (!hasAssignment) {
            throw new BadRequestException("Please assign a department and responsible official in Step 2 before updating the complaint status.");
        }
        if (request.getStatus() == null) {
            throw new BadRequestException("Please select a target status.");
        }

        ComplaintStatus newStatus = request.getStatus();
        if (newStatus == ComplaintStatus.RESOLVED) {
            if (complaint.getResolvedImagePath() == null || complaint.getResolvedImagePath().isBlank()) {
                throw new BadRequestException("Result / resolved photograph is required to mark a complaint as Resolved.");
            }
            String resRemarks = (request.getResolutionRemarks() != null && !request.getResolutionRemarks().isBlank())
                    ? request.getResolutionRemarks().trim()
                    : (request.getRemarks() != null ? request.getRemarks().trim() : "");
            if (resRemarks.isBlank()) {
                throw new BadRequestException("Resolution remarks are required when marking a complaint as Resolved.");
            }
            complaint.setResolutionRemarks(resRemarks);
            complaint.setResolvedAt(LocalDateTime.now());
        } else if (newStatus == ComplaintStatus.REJECTED) {
            if (request.getRemarks() == null || request.getRemarks().isBlank()) {
                throw new BadRequestException("Rejection remarks are required.");
            }
            complaint.setAdminRemarks(request.getRemarks().trim());
        } else {
            if (request.getRemarks() != null && !request.getRemarks().isBlank()) {
                complaint.setAdminRemarks(request.getRemarks().trim());
            }
            if (complaint.getResolvedAt() != null) {
                complaint.setResolvedAt(null);
            }
        }

        if (request.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new BadRequestException("Selected department not found."));
            complaint.setDepartment(dept);
        }
        if (request.getOfficialId() != null) {
            Official official = officialRepository.findById(request.getOfficialId())
                    .orElseThrow(() -> new BadRequestException("Selected official not found."));
            complaint.setOfficial(official);
            if (complaint.getDepartment() == null) {
                complaint.setDepartment(official.getDepartment());
            }
        }

        complaint.setStatus(newStatus);
        complaint = complaintRepository.save(complaint);

        String historyNote = newStatus == ComplaintStatus.RESOLVED
                ? complaint.getResolutionRemarks()
                : (request.getRemarks() != null && !request.getRemarks().isBlank()
                    ? request.getRemarks().trim()
                    : "Status updated to " + newStatus.getLabel());

        recordHistory(complaint, newStatus, historyNote, UserRole.ADMIN, adminName);
        notificationHookService.onComplaintStatusChanged(complaint, historyNote);
        return toDetailResponse(complaint);
    }

    @Transactional
    public ComplaintDetailResponse resolveComplaintWithPhoto(Long panchayatId, String complaintCode,
                                                             String resolutionRemarks, MultipartFile photo, String adminName) {
        Complaint complaint = findAdminComplaintOrThrow(panchayatId, complaintCode);
        if (complaint.getStatus() == ComplaintStatus.SUBMITTED) {
            throw new BadRequestException("Please verify the complaint details in Step 1 before resolving.");
        }
        if (complaint.getStatus() == ComplaintStatus.REJECTED) {
            throw new BadRequestException("This complaint was rejected in Step 1. Re-verify and accept it before resolving.");
        }
        if (complaint.getDepartment() == null && complaint.getOfficial() == null) {
            throw new BadRequestException("Please assign a department and responsible official in Step 2 before resolving.");
        }
        if (resolutionRemarks == null || resolutionRemarks.isBlank()) {
            throw new BadRequestException("Resolution remarks are required when marking a complaint as Resolved.");
        }
        if (photo == null || photo.isEmpty()) {
            throw new BadRequestException("Result / resolved photograph is required to mark a complaint as Resolved.");
        }

        String storedImage = fileStorageService.storeComplaintPhoto(photo);
        complaint.setResolutionRemarks(resolutionRemarks.trim());
        complaint.setResolvedImagePath(storedImage);
        complaint.setResolvedAt(LocalDateTime.now());
        complaint.setStatus(ComplaintStatus.RESOLVED);
        complaint = complaintRepository.save(complaint);

        recordHistory(complaint, ComplaintStatus.RESOLVED, complaint.getResolutionRemarks(), UserRole.ADMIN, adminName);
        notificationHookService.onComplaintStatusChanged(complaint, complaint.getResolutionRemarks());
        return toDetailResponse(complaint);
    }

    @Transactional
    public ComplaintDetailResponse uploadResolvedPhoto(Long panchayatId, String complaintCode, MultipartFile photo, String adminName) {
        Complaint complaint = findAdminComplaintOrThrow(panchayatId, complaintCode);
        if (complaint.getStatus() != ComplaintStatus.RESOLVED) {
            throw new BadRequestException("Mark the complaint as Resolved before posting a result photograph.");
        }
        if (photo == null || photo.isEmpty()) {
            throw new BadRequestException("Please choose a result photograph to upload.");
        }
        String storedImage = fileStorageService.storeComplaintPhoto(photo);
        complaint.setResolvedImagePath(storedImage);
        complaint = complaintRepository.save(complaint);
        String historyNote = "Result / resolved work photograph posted by official.";
        recordHistory(complaint, ComplaintStatus.RESOLVED, historyNote, UserRole.ADMIN, adminName);
        notificationHookService.onComplaintStatusChanged(complaint, historyNote);
        return toDetailResponse(complaint);
    }

    @Transactional(readOnly = true)
    public boolean canUserAccessPhoto(Long userId, UserRole role, Long panchayatId, String filename) {
        if (role == UserRole.ADMIN) {
            if (panchayatId == null) {
                return false;
            }
            return complaintRepository.findByPanchayatIdOrderBySubmittedAtDesc(panchayatId)
                    .stream()
                    .anyMatch(c -> filename.equals(c.getImagePath()) || filename.equals(c.getResolvedImagePath()));
        }
        return complaintRepository.findByCitizenIdOrderBySubmittedAtDesc(userId)
                .stream()
                .anyMatch(c -> filename.equals(c.getImagePath()) || filename.equals(c.getResolvedImagePath()));
    }

    @Transactional(readOnly = true)
    public List<String> getDistinctVillages(Long panchayatId) {
        if (panchayatId == null) {
            return List.of();
        }
        return complaintRepository.findDistinctVillagesByPanchayatId(panchayatId);
    }

    private Complaint findAdminComplaintOrThrow(Long panchayatId, String complaintCode) {
        Complaint complaint = findByCodeOrThrow(complaintCode);
        if (panchayatId == null || complaint.getPanchayat() == null
                || !complaint.getPanchayat().getId().equals(panchayatId)) {
            throw new ForbiddenException("Access denied: This complaint belongs to another Gram Panchayat office.");
        }
        return complaint;
    }

    public Complaint findByCodeOrThrow(String complaintCode) {
        return complaintRepository.findByComplaintCodeIgnoreCase(complaintCode.trim())
                .orElseThrow(() -> new ResourceNotFoundException("Complaint with ID '" + complaintCode + "' was not found."));
    }

    private void recordHistory(Complaint complaint, ComplaintStatus status, String remarks, UserRole role, String actorName) {
        ComplaintStatusHistory history = new ComplaintStatusHistory();
        history.setComplaint(complaint);
        history.setStatus(status);
        history.setRemarks(remarks);
        history.setUpdatedByRole(role);
        history.setUpdatedByName(actorName);
        historyRepository.save(history);
    }

    private String generateUniqueComplaintCode() {
        int year = Year.now().getValue();
        long sequence = complaintRepository.count() + 1;
        String code;
        do {
            code = String.format("GP-%d-%04d", year, sequence);
            sequence++;
        } while (complaintRepository.existsByComplaintCodeIgnoreCase(code));
        return code;
    }

    private List<StatusHistoryResponse> getHistoryResponses(Long complaintId) {
        return historyRepository.findByComplaintIdOrderByChangedAtAsc(complaintId)
                .stream()
                .map(h -> new StatusHistoryResponse(
                        h.getId(), h.getStatus(), h.getRemarks(),
                        h.getUpdatedByRole(), h.getUpdatedByName(), h.getChangedAt()))
                .toList();
    }

    private ComplaintSummaryResponse toSummaryResponse(Complaint c) {
        return new ComplaintSummaryResponse(
                c.getId(),
                c.getComplaintCode(),
                c.getTitle(),
                c.getCategory().getName(),
                c.getPanchayat() != null ? c.getPanchayat().getId() : null,
                c.getPanchayat() != null ? c.getPanchayat().getOfficeCode() : null,
                c.getPanchayat() != null ? c.getPanchayat().getName() : null,
                c.getVillageName(),
                c.getLocationDetails(),
                c.getCitizen().getFullName(),
                c.getCitizen().getMobileNumber(),
                c.getDepartment() != null ? c.getDepartment().getName() : null,
                c.getOfficial() != null ? c.getOfficial().getFullName() : null,
                c.getStatus(),
                c.getImagePath() != null && !c.getImagePath().isBlank(),
                c.getSubmittedAt(),
                c.getResolvedAt()
        );
    }

    private ComplaintDetailResponse toDetailResponse(Complaint c) {
        ComplaintDetailResponse dto = new ComplaintDetailResponse();
        dto.setId(c.getId());
        dto.setComplaintCode(c.getComplaintCode());
        if (c.getPanchayat() != null) {
            dto.setPanchayatId(c.getPanchayat().getId());
            dto.setPanchayatCode(c.getPanchayat().getOfficeCode());
            dto.setPanchayatName(c.getPanchayat().getName());
            dto.setPanchayatTaluk(c.getPanchayat().getTaluk());
            dto.setPanchayatDistrict(c.getPanchayat().getDistrict());
        }
        dto.setCategoryId(c.getCategory().getId());
        dto.setCategoryName(c.getCategory().getName());
        dto.setTitle(c.getTitle());
        dto.setDescription(c.getDescription());
        dto.setVillageName(c.getVillageName());
        dto.setLocationDetails(c.getLocationDetails());
        dto.setLatitude(c.getLatitude());
        dto.setLongitude(c.getLongitude());
        dto.setImagePath(c.getImagePath());
        dto.setResolvedImagePath(c.getResolvedImagePath());
        dto.setCitizenId(c.getCitizen().getId());
        dto.setCitizenName(c.getCitizen().getFullName());
        dto.setCitizenMobile(c.getCitizen().getMobileNumber());
        dto.setCitizenEmail(c.getCitizen().getEmail());
        if (c.getDepartment() != null) {
            dto.setDepartmentId(c.getDepartment().getId());
            dto.setDepartmentName(c.getDepartment().getName());
        }
        if (c.getOfficial() != null) {
            dto.setOfficialId(c.getOfficial().getId());
            dto.setOfficialName(c.getOfficial().getFullName());
            dto.setOfficialDesignation(c.getOfficial().getDesignation());
            dto.setOfficialMobile(c.getOfficial().getMobileNumber());
        }
        dto.setStatus(c.getStatus());
        dto.setAdminRemarks(c.getAdminRemarks());
        dto.setResolutionRemarks(c.getResolutionRemarks());
        dto.setSubmittedAt(c.getSubmittedAt());
        dto.setResolvedAt(c.getResolvedAt());
        dto.setUpdatedAt(c.getUpdatedAt());
        dto.setStatusHistory(getHistoryResponses(c.getId()));
        feedbackRepository.findByComplaintId(c.getId()).ifPresent(f -> dto.setFeedback(
                new FeedbackResponse(f.getId(), c.getComplaintCode(), c.getCitizen().getFullName(),
                        f.getRating(), f.getMessage(), f.getCreatedAt())
        ));
        return dto;
    }
}
