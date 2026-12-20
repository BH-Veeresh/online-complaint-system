package com.grampanchayat.cms.service;

import com.grampanchayat.cms.dto.AdminRegisterRequest;
import com.grampanchayat.cms.dto.AuthRequest;
import com.grampanchayat.cms.dto.AuthResponse;
import com.grampanchayat.cms.dto.CitizenRegisterRequest;
import com.grampanchayat.cms.entity.Admin;
import com.grampanchayat.cms.entity.Citizen;
import com.grampanchayat.cms.entity.Panchayat;
import com.grampanchayat.cms.entity.UserRole;
import com.grampanchayat.cms.exception.BadRequestException;
import com.grampanchayat.cms.exception.ConflictException;
import com.grampanchayat.cms.exception.ResourceNotFoundException;
import com.grampanchayat.cms.repository.AdminRepository;
import com.grampanchayat.cms.repository.CitizenRepository;
import com.grampanchayat.cms.repository.PanchayatRepository;
import com.grampanchayat.cms.security.AuthenticatedUser;
import com.grampanchayat.cms.security.JwtService;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final CitizenRepository citizenRepository;
    private final AdminRepository adminRepository;
    private final PanchayatRepository panchayatRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(CitizenRepository citizenRepository,
                       AdminRepository adminRepository,
                       PanchayatRepository panchayatRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.citizenRepository = citizenRepository;
        this.adminRepository = adminRepository;
        this.panchayatRepository = panchayatRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse registerCitizen(CitizenRegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        String mobile = request.getMobileNumber().trim();

        if (citizenRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email address already exists.");
        }
        if (citizenRepository.existsByMobileNumber(mobile)) {
            throw new ConflictException("An account with this mobile number already exists.");
        }

        Panchayat panchayat = panchayatRepository.findById(request.getPanchayatId())
                .orElseThrow(() -> new BadRequestException("Selected Gram Panchayat office was not found."));

        Citizen citizen = new Citizen();
        citizen.setPanchayat(panchayat);
        citizen.setFullName(request.getFullName().trim());
        citizen.setMobileNumber(mobile);
        citizen.setEmail(email);
        citizen.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        citizen.setVillageName(request.getVillageName().trim());
        citizen.setAddress(request.getAddress().trim());

        citizen = citizenRepository.save(citizen);
        AuthenticatedUser principal = new AuthenticatedUser(
                citizen.getId(), citizen.getEmail(), citizen.getFullName(), UserRole.CITIZEN, panchayat.getId());
        String token = jwtService.generateToken(principal);

        return new AuthResponse(token, citizen.getId(), citizen.getFullName(),
                citizen.getEmail(), citizen.getVillageName(), null, UserRole.CITIZEN,
                panchayat.getId(), panchayat.getOfficeCode(), panchayat.getName());
    }

    public AuthResponse loginCitizen(AuthRequest request) {
        String identifier = request.getIdentifier().trim();
        Citizen citizen = citizenRepository.findByEmailIgnoreCase(identifier)
                .or(() -> citizenRepository.findByMobileNumber(identifier))
                .orElseThrow(() -> new BadCredentialsException("Invalid email/mobile number or password."));

        if (!passwordEncoder.matches(request.getPassword(), citizen.getPasswordHash())) {
            throw new BadCredentialsException("Invalid email/mobile number or password.");
        }

        Panchayat panchayat = citizen.getPanchayat();
        Long pId = panchayat != null ? panchayat.getId() : null;
        String pCode = panchayat != null ? panchayat.getOfficeCode() : null;
        String pName = panchayat != null ? panchayat.getName() : null;

        AuthenticatedUser principal = new AuthenticatedUser(
                citizen.getId(), citizen.getEmail(), citizen.getFullName(), UserRole.CITIZEN, pId);
        String token = jwtService.generateToken(principal);

        return new AuthResponse(token, citizen.getId(), citizen.getFullName(),
                citizen.getEmail(), citizen.getVillageName(), null, UserRole.CITIZEN,
                pId, pCode, pName);
    }

    public AuthResponse loginAdmin(AuthRequest request) {
        if (request.getPanchayatId() == null) {
            throw new BadRequestException("Please select your Gram Panchayat office.");
        }

        String identifier = request.getIdentifier().trim();
        Admin admin = adminRepository.findByUsernameIgnoreCase(identifier)
                .or(() -> adminRepository.findByEmailIgnoreCase(identifier))
                .orElseThrow(() -> new BadCredentialsException("Incorrect username or official email."));

        if (!passwordEncoder.matches(request.getPassword(), admin.getPasswordHash())) {
            throw new BadCredentialsException("Incorrect password.");
        }

        Panchayat panchayat = admin.getPanchayat();
        if (panchayat == null || !panchayat.getId().equals(request.getPanchayatId())) {
            throw new BadCredentialsException("Selected Gram Panchayat office is incorrect for this account.");
        }

        AuthenticatedUser principal = new AuthenticatedUser(
                admin.getId(), admin.getEmail(), admin.getFullName(), UserRole.ADMIN, panchayat.getId());
        String token = jwtService.generateToken(principal);

        return new AuthResponse(token, admin.getId(), admin.getFullName(),
                admin.getEmail(), null, admin.getDesignation(), UserRole.ADMIN,
                panchayat.getId(), panchayat.getOfficeCode(), panchayat.getName());
    }

    @Transactional
    public AuthResponse registerAdmin(AdminRegisterRequest request) {
        String username = request.getUsername().trim();
        String email = request.getEmail().trim().toLowerCase();
        String mobile = request.getMobileNumber().trim();

        if (adminRepository.existsByUsernameIgnoreCase(username)) {
            throw new ConflictException("This admin username already exists for another Gram Panchayat office.");
        }
        if (adminRepository.existsByEmailIgnoreCase(email) || panchayatRepository.existsByContactEmailIgnoreCase(email)) {
            throw new ConflictException("This official email already exists for another Gram Panchayat office.");
        }
        if (adminRepository.existsByMobileNumber(mobile) || panchayatRepository.existsByContactPhone(mobile)) {
            throw new ConflictException("This mobile number already exists for another Gram Panchayat office.");
        }

        String mode = request.getOfficeMode() != null ? request.getOfficeMode().trim().toLowerCase() : "existing";
        Panchayat panchayat;

        if ("new".equals(mode)) {
            String officeCode = request.getOfficeCode() != null ? request.getOfficeCode().trim().toUpperCase() : "";
            String officeName = request.getOfficeName() != null ? request.getOfficeName().trim() : "";
            String taluk = request.getTaluk() != null ? request.getTaluk().trim() : "";
            String district = request.getDistrict() != null ? request.getDistrict().trim() : "";
            String officeAddress = request.getOfficeAddress() != null ? request.getOfficeAddress().trim() : "";

            if (!PanchayatService.OFFICE_CODE_PATTERN.matcher(officeCode).matches()) {
                throw new BadRequestException("Unique Office ID must use GP-OFF- followed by digits (e.g., GP-OFF-106).");
            }
            if (officeName.length() < 3) {
                throw new BadRequestException("Please enter a valid Gram Panchayat office name.");
            }
            if (taluk.length() < 2 || district.length() < 2) {
                throw new BadRequestException("Please enter both Taluk and District.");
            }
            if (officeAddress.length() < 5) {
                throw new BadRequestException("Please enter the Gram Panchayat office address.");
            }
            if (panchayatRepository.existsByOfficeCodeIgnoreCase(officeCode)) {
                throw new ConflictException("Office ID \"" + officeCode + "\" is already registered.");
            }
            if (panchayatRepository.existsByNameIgnoreCase(officeName)) {
                throw new ConflictException("Gram Panchayat \"" + officeName + "\" already exists.");
            }
            if (panchayatRepository.existsByAddressIgnoreCase(officeAddress)) {
                throw new ConflictException("This office address already exists for another Gram Panchayat office.");
            }

            panchayat = new Panchayat();
            panchayat.setOfficeCode(officeCode);
            panchayat.setName(officeName);
            panchayat.setTaluk(taluk);
            panchayat.setDistrict(district);
            panchayat.setAddress(officeAddress);
            panchayat.setContactPhone(mobile);
            panchayat.setContactEmail(email);
            panchayat.setActive(true);
            panchayat = panchayatRepository.save(panchayat);
        } else {
            if (request.getPanchayatId() == null) {
                throw new BadRequestException("Please select your Gram Panchayat office.");
            }
            panchayat = panchayatRepository.findById(request.getPanchayatId())
                    .orElseThrow(() -> new ResourceNotFoundException("Selected Gram Panchayat office was not found."));
            if (adminRepository.existsByPanchayatId(panchayat.getId())) {
                throw new ConflictException("Only one login account is allowed per Gram Panchayat office. This office already has an admin login.");
            }
        }

        Admin admin = new Admin();
        admin.setPanchayat(panchayat);
        admin.setFullName(request.getFullName().trim());
        admin.setDesignation(request.getDesignation().trim());
        admin.setMobileNumber(mobile);
        admin.setUsername(username);
        admin.setEmail(email);
        admin.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        admin = adminRepository.save(admin);

        AuthenticatedUser principal = new AuthenticatedUser(
                admin.getId(), admin.getEmail(), admin.getFullName(), UserRole.ADMIN, panchayat.getId());
        String token = jwtService.generateToken(principal);

        return new AuthResponse(token, admin.getId(), admin.getFullName(),
                admin.getEmail(), null, admin.getDesignation(), UserRole.ADMIN,
                panchayat.getId(), panchayat.getOfficeCode(), panchayat.getName());
    }
}
