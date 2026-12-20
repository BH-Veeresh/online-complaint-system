package com.grampanchayat.cms.service;

import com.grampanchayat.cms.dto.PanchayatRankingResponse;
import com.grampanchayat.cms.dto.PanchayatRequest;
import com.grampanchayat.cms.dto.PanchayatSummaryResponse;
import com.grampanchayat.cms.entity.Admin;
import com.grampanchayat.cms.entity.ComplaintStatus;
import com.grampanchayat.cms.entity.Panchayat;
import com.grampanchayat.cms.exception.BadRequestException;
import com.grampanchayat.cms.exception.ConflictException;
import com.grampanchayat.cms.repository.AdminRepository;
import com.grampanchayat.cms.repository.ComplaintRepository;
import com.grampanchayat.cms.repository.PanchayatRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.regex.Pattern;

@Service
public class PanchayatService {

    public static final Pattern OFFICE_CODE_PATTERN = Pattern.compile("^GP-OFF-\\d+$");

    private static final List<ComplaintStatus> PENDING_STATUSES = List.of(
            ComplaintStatus.SUBMITTED,
            ComplaintStatus.VERIFIED,
            ComplaintStatus.ASSIGNED,
            ComplaintStatus.IN_PROGRESS
    );

    private final PanchayatRepository panchayatRepository;
    private final AdminRepository adminRepository;
    private final ComplaintRepository complaintRepository;
    private final PasswordEncoder passwordEncoder;

    public PanchayatService(PanchayatRepository panchayatRepository,
                            AdminRepository adminRepository,
                            ComplaintRepository complaintRepository,
                            PasswordEncoder passwordEncoder) {
        this.panchayatRepository = panchayatRepository;
        this.adminRepository = adminRepository;
        this.complaintRepository = complaintRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<PanchayatSummaryResponse> getActivePanchayats() {
        return panchayatRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(gp -> new PanchayatSummaryResponse(
                        gp.getId(),
                        gp.getOfficeCode(),
                        gp.getName(),
                        gp.getTaluk(),
                        gp.getDistrict(),
                        gp.getAddress(),
                        gp.getContactPhone(),
                        gp.getContactEmail(),
                        adminRepository.existsByPanchayatId(gp.getId()),
                        null
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<PanchayatRankingResponse> getPanchayatRankings() {
        List<Panchayat> activeOffices = panchayatRepository.findByActiveTrueOrderByNameAsc();
        List<PanchayatRankingResponse> rankings = new ArrayList<>();

        for (Panchayat gp : activeOffices) {
            long total = complaintRepository.countByPanchayatId(gp.getId());
            long pending = complaintRepository.countByPanchayatIdAndStatusIn(gp.getId(), PENDING_STATUSES);
            long inProgress = complaintRepository.countByPanchayatIdAndStatus(gp.getId(), ComplaintStatus.IN_PROGRESS);
            long resolved = complaintRepository.countByPanchayatIdAndStatus(gp.getId(), ComplaintStatus.RESOLVED);
            double pct = total > 0 ? Math.round(((resolved * 100.0) / total) * 10.0) / 10.0 : 0.0;

            PanchayatRankingResponse item = new PanchayatRankingResponse();
            item.setId(gp.getId());
            item.setOfficeCode(gp.getOfficeCode());
            item.setName(gp.getName());
            item.setTaluk(gp.getTaluk());
            item.setDistrict(gp.getDistrict());
            item.setAddress(gp.getAddress());
            item.setContactPhone(gp.getContactPhone());
            item.setContactEmail(gp.getContactEmail());
            item.setTotalComplaints(total);
            item.setPendingComplaints(pending);
            item.setInProgressComplaints(inProgress);
            item.setResolvedComplaints(resolved);
            item.setResolutionPercentage(pct);
            item.setHasAdmin(adminRepository.existsByPanchayatId(gp.getId()));
            rankings.add(item);
        }

        rankings.sort(
                Comparator.comparingDouble(PanchayatRankingResponse::getResolutionPercentage).reversed()
                        .thenComparing(Comparator.comparingLong(PanchayatRankingResponse::getResolvedComplaints).reversed())
                        .thenComparing(Comparator.comparingLong(PanchayatRankingResponse::getTotalComplaints).reversed())
                        .thenComparing(PanchayatRankingResponse::getName, String.CASE_INSENSITIVE_ORDER)
        );

        for (int i = 0; i < rankings.size(); i++) {
            rankings.get(i).setRank(i + 1);
        }
        return rankings;
    }

    @Transactional
    public PanchayatSummaryResponse createPanchayatWithAdmin(PanchayatRequest request) {
        String officeCode = request.getOfficeCode().trim().toUpperCase();
        if (!OFFICE_CODE_PATTERN.matcher(officeCode).matches()) {
            throw new BadRequestException("Unique Office ID must use GP-OFF- followed by digits (e.g., GP-OFF-106).");
        }

        String name = request.getName().trim();
        String taluk = request.getTaluk().trim();
        String district = request.getDistrict().trim();
        String address = request.getAddress().trim();
        String phone = request.getContactPhone() != null && !request.getContactPhone().isBlank()
                ? request.getContactPhone().trim() : null;
        String email = request.getContactEmail() != null && !request.getContactEmail().isBlank()
                ? request.getContactEmail().trim().toLowerCase() : null;

        if (panchayatRepository.existsByOfficeCodeIgnoreCase(officeCode)) {
            throw new ConflictException("Office ID \"" + officeCode + "\" is already registered.");
        }
        if (panchayatRepository.existsByNameIgnoreCase(name)) {
            throw new ConflictException("Gram Panchayat \"" + name + "\" already exists.");
        }
        if (panchayatRepository.existsByAddressIgnoreCase(address)) {
            throw new ConflictException("This office address already exists for another Gram Panchayat office.");
        }
        if (phone != null && (panchayatRepository.existsByContactPhone(phone) || adminRepository.existsByMobileNumber(phone))) {
            throw new ConflictException("This contact mobile number already exists for another Gram Panchayat office.");
        }
        if (email != null && (panchayatRepository.existsByContactEmailIgnoreCase(email) || adminRepository.existsByEmailIgnoreCase(email))) {
            throw new ConflictException("This contact email already exists for another Gram Panchayat office.");
        }

        Panchayat gp = new Panchayat();
        gp.setOfficeCode(officeCode);
        gp.setName(name);
        gp.setTaluk(taluk);
        gp.setDistrict(district);
        gp.setAddress(address);
        gp.setContactPhone(phone);
        gp.setContactEmail(email);
        gp.setActive(true);
        gp = panchayatRepository.save(gp);

        String adminUsername = buildUniqueAdminUsername(name, officeCode);
        String adminEmail = email != null ? email : buildUniqueAdminEmail(adminUsername);
        String adminMobile = phone != null ? phone : generateUniqueSyntheticMobile();

        Admin admin = new Admin();
        admin.setPanchayat(gp);
        admin.setFullName(name + " PDO");
        admin.setUsername(adminUsername);
        admin.setEmail(adminEmail);
        admin.setPasswordHash(passwordEncoder.encode("Admin@123"));
        admin.setDesignation("Panchayat Development Officer (PDO)");
        admin.setMobileNumber(adminMobile);
        adminRepository.save(admin);

        return new PanchayatSummaryResponse(
                gp.getId(),
                gp.getOfficeCode(),
                gp.getName(),
                gp.getTaluk(),
                gp.getDistrict(),
                gp.getAddress(),
                gp.getContactPhone(),
                gp.getContactEmail(),
                true,
                admin.getUsername()
        );
    }

    private String buildUniqueAdminUsername(String name, String officeCode) {
        String baseSlug = name.toLowerCase()
                .replaceAll("gram\\s*panchayat", "")
                .replaceAll("[^a-z0-9]+", "")
                .trim();
        if (baseSlug.isBlank()) {
            baseSlug = officeCode.toLowerCase().replaceAll("[^a-z0-9]+", "");
        }
        String candidate = "admin." + baseSlug;
        int suffix = 2;
        while (adminRepository.existsByUsernameIgnoreCase(candidate)) {
            candidate = "admin." + baseSlug + suffix;
            suffix++;
        }
        return candidate;
    }

    private String buildUniqueAdminEmail(String username) {
        String candidate = username + "@panchayat.gov.in";
        int suffix = 2;
        while (adminRepository.existsByEmailIgnoreCase(candidate)) {
            candidate = username + suffix + "@panchayat.gov.in";
            suffix++;
        }
        return candidate;
    }

    private String generateUniqueSyntheticMobile() {
        long base = 9000000100L + adminRepository.count();
        String mobile;
        do {
            mobile = String.valueOf(base++);
        } while (adminRepository.existsByMobileNumber(mobile));
        return mobile;
    }
}
