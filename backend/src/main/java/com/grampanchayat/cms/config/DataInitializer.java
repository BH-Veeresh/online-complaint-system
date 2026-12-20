package com.grampanchayat.cms.config;

import com.grampanchayat.cms.entity.*;
import com.grampanchayat.cms.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final PanchayatRepository panchayatRepository;
    private final ComplaintCategoryRepository categoryRepository;
    private final DepartmentRepository departmentRepository;
    private final OfficialRepository officialRepository;
    private final AdminRepository adminRepository;
    private final CitizenRepository citizenRepository;
    private final ComplaintRepository complaintRepository;
    private final ComplaintStatusHistoryRepository historyRepository;
    private final FeedbackRepository feedbackRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(PanchayatRepository panchayatRepository,
                           ComplaintCategoryRepository categoryRepository,
                           DepartmentRepository departmentRepository,
                           OfficialRepository officialRepository,
                           AdminRepository adminRepository,
                           CitizenRepository citizenRepository,
                           ComplaintRepository complaintRepository,
                           ComplaintStatusHistoryRepository historyRepository,
                           FeedbackRepository feedbackRepository,
                           NotificationRepository notificationRepository,
                           PasswordEncoder passwordEncoder) {
        this.panchayatRepository = panchayatRepository;
        this.categoryRepository = categoryRepository;
        this.departmentRepository = departmentRepository;
        this.officialRepository = officialRepository;
        this.adminRepository = adminRepository;
        this.citizenRepository = citizenRepository;
        this.complaintRepository = complaintRepository;
        this.historyRepository = historyRepository;
        this.feedbackRepository = feedbackRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        Panchayat rampura = ensurePanchayat("GP-OFF-101", "Rampura Gram Panchayat", "Hoskote", "Bengaluru Rural",
                "Gram Panchayat Bhavan, Main Road, Rampura", "080-23451011", "rampura.gp@gov.in");
        Panchayat hosahalli = ensurePanchayat("GP-OFF-102", "Hosahalli Gram Panchayat", "Nelamangala", "Bengaluru Rural",
                "Panchayat Office Complex, Temple Street, Hosahalli", "080-23451022", "hosahalli.gp@gov.in");
        Panchayat belur = ensurePanchayat("GP-OFF-103", "Belur Gram Panchayat", "Belur", "Hassan",
                "Panchayat Kendra, Station Road, Belur", "08177-222103", "belur.gp@gov.in");
        Panchayat kengeri = ensurePanchayat("GP-OFF-104", "Kengeri Rural Gram Panchayat", "Bengaluru South", "Bengaluru Urban",
                "Civic Seva Bhavan, Ward 1, Kengeri Rural", "080-23451044", "kengerirural.gp@gov.in");
        Panchayat devanahalli = ensurePanchayat("GP-OFF-105", "Devanahalli Gram Panchayat", "Devanahalli", "Bengaluru Rural",
                "Old Fort Road, Panchayat Bhavan, Devanahalli", "080-23451055", "devanahalli.gp@gov.in");

        seedCategories();
        seedDepartmentsAndOfficials();

        Admin rampuraAdmin = ensureAdmin(rampura, "Prakash Deshpande", "admin.rampura",
                "admin.rampura@gpportal.gov.in", "Panchayat Development Officer (PDO)", "9845099901");
        Admin hosahalliAdmin = ensureAdmin(hosahalli, "Meenakshi Shetty", "admin.hosahalli",
                "admin.hosahalli@gpportal.gov.in", "Panchayat Development Officer (PDO)", "9845099902");
        Admin belurAdmin = ensureAdmin(belur, "Harishankar Gowda", "admin.belur",
                "admin.belur@gpportal.gov.in", "Panchayat Development Officer (PDO)", "9845099903");
        Admin kengeriAdmin = ensureAdmin(kengeri, "Savitha Murthy", "admin.kengeri",
                "admin.kengeri@gpportal.gov.in", "Panchayat Development Officer (PDO)", "9845099904");
        ensureAdmin(devanahalli, "Nagarajachar B", "admin.devanahalli",
                "admin.devanahalli@gpportal.gov.in", "Panchayat Development Officer (PDO)", "9845099905");

        Citizen ananya = ensureCitizen(rampura, "Ananya Rao", "9876543210", "ananya.rao@example.com",
                "Rampura", "House No. 42, Near Primary School, Ward 2, Rampura");
        Citizen kiran = ensureCitizen(belur, "Kiran Kumar", "9876543211", "kiran.kumar@example.com",
                "Belur", "Plot 18, Temple Street, Belur");
        Citizen meena = ensureCitizen(hosahalli, "Meena Kumari", "9876543212", "meena.kumari@example.com",
                "Hosahalli", "Main Bazaar Cross, Hosahalli");

        seedSampleComplaintsIfEmpty(
                rampura, hosahalli, belur, kengeri, devanahalli,
                rampuraAdmin, hosahalliAdmin, belurAdmin, kengeriAdmin,
                ananya, kiran, meena
        );
        if (notificationRepository.count() == 0) {
            Notification sampleNotif = new Notification();
            sampleNotif.setCitizen(ananya);
            sampleNotif.setComplaintCode("GP-2026-0002");
            sampleNotif.setTitle("Application Accepted (GP-2026-0002)");
            sampleNotif.setMessage("Your application number : GP-2026-0002 is submitted. Thank you for your step, we sincerely consider your complaint. Thank you!");
            sampleNotif.setRead(false);
            notificationRepository.save(sampleNotif);
        }
    }

    private Panchayat ensurePanchayat(String code, String name, String taluk, String district,
                                      String address, String phone, String email) {
        return panchayatRepository.findByOfficeCodeIgnoreCase(code).orElseGet(() -> {
            Panchayat gp = new Panchayat();
            gp.setOfficeCode(code);
            gp.setName(name);
            gp.setTaluk(taluk);
            gp.setDistrict(district);
            gp.setAddress(address);
            gp.setContactPhone(phone);
            gp.setContactEmail(email);
            gp.setActive(true);
            return panchayatRepository.save(gp);
        });
    }

    private void seedCategories() {
        List<String[]> categories = List.of(
            new String[]{"Water Supply", "Drinking water pipeline leaks, irregular supply, borewell and overhead tank issues"},
            new String[]{"Roads and Infrastructure", "Damaged village roads, potholes, culverts, speed breakers, and public buildings"},
            new String[]{"Street Lights", "Non-functional LED street lights, broken poles, and dark stretches"},
            new String[]{"Drainage", "Blocked storm-water drains, open drain overflow, and culvert cleaning"},
            new String[]{"Sanitation", "Solid waste collection, public toilet maintenance, and village cleanliness"},
            new String[]{"Electricity", "Transformer faults, low voltage, loose wires, and Panchayat power lines"},
            new String[]{"Other", "Other civic grievances falling under Gram Panchayat jurisdiction"}
        );
        for (String[] entry : categories) {
            if (categoryRepository.findByNameIgnoreCase(entry[0]).isEmpty()) {
                ComplaintCategory cat = new ComplaintCategory();
                cat.setName(entry[0]);
                cat.setDescription(entry[1]);
                cat.setActive(true);
                categoryRepository.save(cat);
            }
        }
    }

    private void seedDepartmentsAndOfficials() {
        Department waterDept = ensureDepartment(
                "Rural Water Supply & Sanitation Dept",
                "Handles drinking water pipelines, borewells, and village sanitation",
                "water.sanitation@gpportal.gov.in", "080-23451001");
        Department pwdDept = ensureDepartment(
                "Public Works & Roads Dept",
                "Maintains Gram Panchayat roads, drainage channels, and civic structures",
                "pwd.roads@gpportal.gov.in", "080-23451002");
        Department elecDept = ensureDepartment(
                "Rural Electrification & Street Lighting Dept",
                "Manages street lights, Panchayat power connections, and electrical safety",
                "electricity@gpportal.gov.in", "080-23451003");
        Department civicDept = ensureDepartment(
                "General Civic Administration Dept",
                "Handles general Panchayat grievances and cross-department coordination",
                "admin.civic@gpportal.gov.in", "080-23451004");

        ensureOfficial("Ramesh Gowda", "Waterman & Pipeline Supervisor", "9845011001", "ramesh.gowda@gpportal.gov.in", waterDept);
        ensureOfficial("Lakshmi Devi", "Sanitation Inspector", "9845011002", "lakshmi.devi@gpportal.gov.in", waterDept);
        ensureOfficial("Suresh Kulkarni", "Junior Engineer (Civil)", "9845011003", "suresh.kulkarni@gpportal.gov.in", pwdDept);
        ensureOfficial("Manjunath Naik", "Electrical Lineman & Lighting Officer", "9845011004", "manjunath.naik@gpportal.gov.in", elecDept);
        ensureOfficial("Kavitha Hegde", "Panchayat Secretary Assistant", "9845011005", "kavitha.hegde@gpportal.gov.in", civicDept);
    }

    private Department ensureDepartment(String name, String description, String email, String phone) {
        return departmentRepository.findByNameIgnoreCase(name).orElseGet(() -> {
            Department dept = new Department();
            dept.setName(name);
            dept.setDescription(description);
            dept.setContactEmail(email);
            dept.setContactPhone(phone);
            return departmentRepository.save(dept);
        });
    }

    private void ensureOfficial(String fullName, String designation, String mobile, String email, Department dept) {
        if (!officialRepository.existsByMobileNumber(mobile)) {
            Official official = new Official();
            official.setFullName(fullName);
            official.setDesignation(designation);
            official.setMobileNumber(mobile);
            official.setEmail(email);
            official.setDepartment(dept);
            official.setActive(true);
            officialRepository.save(official);
        }
    }

    private Admin ensureAdmin(Panchayat panchayat, String fullName, String username,
                              String email, String designation, String mobile) {
        return adminRepository.findByPanchayatId(panchayat.getId()).orElseGet(() -> {
            Admin admin = new Admin();
            admin.setPanchayat(panchayat);
            admin.setFullName(fullName);
            admin.setUsername(username);
            admin.setEmail(email);
            admin.setPasswordHash(passwordEncoder.encode("Admin@123"));
            admin.setDesignation(designation);
            admin.setMobileNumber(mobile);
            return adminRepository.save(admin);
        });
    }

    private Citizen ensureCitizen(Panchayat panchayat, String fullName, String mobile,
                                  String email, String villageName, String address) {
        return citizenRepository.findByEmailIgnoreCase(email).orElseGet(() -> {
            Citizen citizen = new Citizen();
            citizen.setPanchayat(panchayat);
            citizen.setFullName(fullName);
            citizen.setMobileNumber(mobile);
            citizen.setEmail(email);
            citizen.setPasswordHash(passwordEncoder.encode("Citizen@123"));
            citizen.setVillageName(villageName);
            citizen.setAddress(address);
            return citizenRepository.save(citizen);
        });
    }

    private void seedSampleComplaintsIfEmpty(Panchayat rampura, Panchayat hosahalli, Panchayat belur,
                                             Panchayat kengeri, Panchayat devanahalli,
                                             Admin rampuraAdmin, Admin hosahalliAdmin,
                                             Admin belurAdmin, Admin kengeriAdmin,
                                             Citizen ananya, Citizen kiran, Citizen meena) {
        if (complaintRepository.count() > 0) {
            return;
        }

        ComplaintCategory water = categoryRepository.findByNameIgnoreCase("Water Supply").orElseThrow();
        ComplaintCategory roads = categoryRepository.findByNameIgnoreCase("Roads and Infrastructure").orElseThrow();
        ComplaintCategory lights = categoryRepository.findByNameIgnoreCase("Street Lights").orElseThrow();
        ComplaintCategory drainage = categoryRepository.findByNameIgnoreCase("Drainage").orElseThrow();
        ComplaintCategory sanitation = categoryRepository.findByNameIgnoreCase("Sanitation").orElseThrow();

        Department waterDept = departmentRepository.findByNameIgnoreCase("Rural Water Supply & Sanitation Dept").orElseThrow();
        Department pwdDept = departmentRepository.findByNameIgnoreCase("Public Works & Roads Dept").orElseThrow();
        Department elecDept = departmentRepository.findByNameIgnoreCase("Rural Electrification & Street Lighting Dept").orElseThrow();

        Official ramesh = officialRepository.findByDepartmentIdAndActiveTrueOrderByFullNameAsc(waterDept.getId()).get(0);
        Official suresh = officialRepository.findByDepartmentIdAndActiveTrueOrderByFullNameAsc(pwdDept.getId()).get(0);
        Official manjunath = officialRepository.findByDepartmentIdAndActiveTrueOrderByFullNameAsc(elecDept.getId()).get(0);

        // Rampura (GP-OFF-101): 4 complaints (1 Resolved, 1 In Progress, 1 Assigned, 1 Submitted)
        Complaint c1 = createSeedComplaint("GP-2026-0001", rampura, ananya, water,
                "Main drinking water pipeline leakage near Ward 2",
                "Continuous water leakage from the main supply joint causing low pressure in Ward 2 households.",
                "Rampura", "Near Government Primary School Gate, Ward 2",
                waterDept, ramesh, ComplaintStatus.RESOLVED,
                "Verified site inspection and assigned pipeline crew.",
                "Damaged PVC elbow joint replaced and water pressure restored across Ward 2.",
                LocalDateTime.now().minusDays(1));
        addHistory(c1, ComplaintStatus.SUBMITTED, "Complaint registered by citizen.", UserRole.CITIZEN, ananya.getFullName());
        addHistory(c1, ComplaintStatus.VERIFIED, "Location and issue verified by PDO office.", UserRole.ADMIN, rampuraAdmin.getFullName());
        addHistory(c1, ComplaintStatus.ASSIGNED, "Assigned to Rural Water Supply & Sanitation Dept and forwarded to Ramesh Gowda.", UserRole.ADMIN, rampuraAdmin.getFullName());
        addHistory(c1, ComplaintStatus.IN_PROGRESS, "Repair team excavated joint and replaced coupling.", UserRole.ADMIN, rampuraAdmin.getFullName());
        addHistory(c1, ComplaintStatus.RESOLVED, "Pipeline repaired and pressure tested.", UserRole.ADMIN, rampuraAdmin.getFullName());

        Feedback fb = new Feedback();
        fb.setComplaint(c1);
        fb.setCitizen(ananya);
        fb.setRating(5);
        fb.setMessage("Prompt action by the Gram Panchayat water supply team. Leakage was fixed within 24 hours.");
        feedbackRepository.save(fb);

        Complaint c2 = createSeedComplaint("GP-2026-0002", rampura, ananya, lights,
                "Three LED street lights not working on Temple Road",
                "Pole numbers 14, 15, and 16 near the village temple junction have been dark for four nights.",
                "Rampura", "Temple Road Junction to Bus Shelter, Ward 1",
                elecDept, manjunath, ComplaintStatus.IN_PROGRESS,
                "Forwarded to lighting officer for driver and timer switch inspection.",
                null, null);
        addHistory(c2, ComplaintStatus.SUBMITTED, "Complaint registered by citizen.", UserRole.CITIZEN, ananya.getFullName());
        addHistory(c2, ComplaintStatus.VERIFIED, "Verified with Ward 1 representative.", UserRole.ADMIN, rampuraAdmin.getFullName());
        addHistory(c2, ComplaintStatus.ASSIGNED, "Forwarded to Manjunath Naik (Electrical Lineman).", UserRole.ADMIN, rampuraAdmin.getFullName());
        addHistory(c2, ComplaintStatus.IN_PROGRESS, "Replacement LED fixtures issued from Panchayat store.", UserRole.ADMIN, rampuraAdmin.getFullName());

        Complaint c3 = createSeedComplaint("GP-2026-0003", rampura, ananya, drainage,
                "Storm-water drain blocked near Dairy Booth",
                "Silt and plastic debris have blocked the open side drain, causing rainwater stagnation.",
                "Rampura", "Opposite Milk Producers Cooperative Society, Rampura",
                pwdDept, suresh, ComplaintStatus.ASSIGNED,
                "Verified and assigned to Public Works & Roads Dept for desilting.",
                null, null);
        addHistory(c3, ComplaintStatus.SUBMITTED, "Complaint registered by citizen.", UserRole.CITIZEN, ananya.getFullName());
        addHistory(c3, ComplaintStatus.VERIFIED, "Site details verified.", UserRole.ADMIN, rampuraAdmin.getFullName());
        addHistory(c3, ComplaintStatus.ASSIGNED, "Assigned to Public Works & Roads Dept (Suresh Kulkarni).", UserRole.ADMIN, rampuraAdmin.getFullName());

        Complaint c4 = createSeedComplaint("GP-2026-0004", rampura, ananya, roads,
                "Deep potholes near Panchayat Anganwadi approach road",
                "Heavy tractor movement has damaged the gravel approach road, making it unsafe for school children.",
                "Rampura", "Anganwadi Center Road, Ward 3, Rampura",
                null, null, ComplaintStatus.SUBMITTED,
                null, null, null);
        addHistory(c4, ComplaintStatus.SUBMITTED, "Complaint registered by citizen.", UserRole.CITIZEN, ananya.getFullName());

        // Belur (GP-OFF-103): 2/2 Resolved (100%)
        Complaint b1 = createSeedComplaint("GP-2026-0005", belur, kiran, water,
                "Overhead tank valve replacement at Belur East",
                "Main gate valve leaking during morning pumping schedule.",
                "Belur", "Near Belur East Tank, Ward 1",
                waterDept, ramesh, ComplaintStatus.RESOLVED,
                "Assigned immediately to water supply engineer.",
                "Replaced rusted brass valve and tested tank pressure.",
                LocalDateTime.now().minusDays(2));
        addHistory(b1, ComplaintStatus.SUBMITTED, "Complaint registered by citizen.", UserRole.CITIZEN, kiran.getFullName());
        addHistory(b1, ComplaintStatus.RESOLVED, "Replaced rusted brass valve.", UserRole.ADMIN, belurAdmin.getFullName());

        Complaint b2 = createSeedComplaint("GP-2026-0006", belur, kiran, sanitation,
                "Solid waste collection schedule missed on Station Road",
                "Waste collection cart skipped Station Road shops for two days.",
                "Belur", "Station Road Market Stretch",
                waterDept, ramesh, ComplaintStatus.RESOLVED,
                "Dispatched sanitation supervisor for route audit.",
                "Cleared accumulated waste and restored daily morning pickup.",
                LocalDateTime.now().minusDays(3));
        addHistory(b2, ComplaintStatus.SUBMITTED, "Complaint registered by citizen.", UserRole.CITIZEN, kiran.getFullName());
        addHistory(b2, ComplaintStatus.RESOLVED, "Daily pickup restored.", UserRole.ADMIN, belurAdmin.getFullName());

        // Hosahalli (GP-OFF-102): 1/2 Resolved (50%)
        Complaint h1 = createSeedComplaint("GP-2026-0007", hosahalli, meena, lights,
                "High-mast pole timer fault at Hosahalli Bus Stand",
                "High-mast light turns off prematurely at midnight.",
                "Hosahalli", "Hosahalli Main Bus Stand Circle",
                elecDept, manjunath, ComplaintStatus.RESOLVED,
                "Inspected control box.",
                "Replaced faulty dusk-to-dawn relay switch.",
                LocalDateTime.now().minusDays(1));
        addHistory(h1, ComplaintStatus.SUBMITTED, "Complaint registered by citizen.", UserRole.CITIZEN, meena.getFullName());
        addHistory(h1, ComplaintStatus.RESOLVED, "Relay switch replaced.", UserRole.ADMIN, hosahalliAdmin.getFullName());

        Complaint h2 = createSeedComplaint("GP-2026-0008", hosahalli, meena, drainage,
                "Culvert slab cracked near Temple Cross",
                "Heavy vehicle wheel cracked concrete drain cover near Temple Cross.",
                "Hosahalli", "Temple Cross Road, Hosahalli",
                null, null, ComplaintStatus.VERIFIED,
                "Inspected slab damage; scheduled PWD repair estimate.",
                null, null);
        addHistory(h2, ComplaintStatus.SUBMITTED, "Complaint registered by citizen.", UserRole.CITIZEN, meena.getFullName());
        addHistory(h2, ComplaintStatus.VERIFIED, "Inspected slab damage.", UserRole.ADMIN, hosahalliAdmin.getFullName());

        // Kengeri Rural (GP-OFF-104): 1/2 Resolved (50%)
        Complaint k1 = createSeedComplaint("GP-2026-0009", kengeri, kiran, roads,
                "Culvert approach patch repair near Kengeri Rural school",
                "Damaged shoulder along school compound road causing puddles.",
                "Kengeri Rural", "Government High School Gate",
                pwdDept, suresh, ComplaintStatus.RESOLVED,
                "Assigned to PWD road crew.",
                "Compacted wet-mix macadam and sealed road shoulder.",
                LocalDateTime.now().minusDays(2));
        addHistory(k1, ComplaintStatus.SUBMITTED, "Complaint registered by citizen.", UserRole.CITIZEN, kiran.getFullName());
        addHistory(k1, ComplaintStatus.RESOLVED, "Road shoulder repaired.", UserRole.ADMIN, kengeriAdmin.getFullName());

        Complaint k2 = createSeedComplaint("GP-2026-0010", kengeri, ananya, water,
                "Handpump handle loose in Colony Ward 4",
                "Handpump chain pin keeps slipping during water pumping.",
                "Kengeri Rural", "Ward 4 Extension Colony",
                null, null, ComplaintStatus.SUBMITTED,
                null, null, null);
        addHistory(k2, ComplaintStatus.SUBMITTED, "Complaint registered by citizen.", UserRole.CITIZEN, ananya.getFullName());

        // Devanahalli (GP-OFF-105): 0/1 Resolved (0%)
        Complaint d1 = createSeedComplaint("GP-2026-0011", devanahalli, meena, sanitation,
                "Drain cleaning required behind Old Fort Market",
                "Stagnant water behind vegetable stalls causing odour.",
                "Devanahalli", "Old Fort Market Lane",
                null, null, ComplaintStatus.SUBMITTED,
                null, null, null);
        addHistory(d1, ComplaintStatus.SUBMITTED, "Complaint registered by citizen.", UserRole.CITIZEN, meena.getFullName());
    }

    private Complaint createSeedComplaint(String code, Panchayat panchayat, Citizen citizen, ComplaintCategory category,
                                          String title, String description, String villageName, String locationDetails,
                                          Department department, Official official, ComplaintStatus status,
                                          String adminRemarks, String resolutionRemarks, LocalDateTime resolvedAt) {
        Complaint c = new Complaint();
        c.setComplaintCode(code);
        c.setPanchayat(panchayat);
        c.setCitizen(citizen);
        c.setCategory(category);
        c.setTitle(title);
        c.setDescription(description);
        c.setVillageName(villageName);
        c.setLocationDetails(locationDetails);
        c.setDepartment(department);
        c.setOfficial(official);
        c.setStatus(status);
        c.setAdminRemarks(adminRemarks);
        c.setResolutionRemarks(resolutionRemarks);
        c.setResolvedAt(resolvedAt);
        return complaintRepository.save(c);
    }

    private void addHistory(Complaint complaint, ComplaintStatus status, String remarks, UserRole role, String actorName) {
        ComplaintStatusHistory history = new ComplaintStatusHistory();
        history.setComplaint(complaint);
        history.setStatus(status);
        history.setRemarks(remarks);
        history.setUpdatedByRole(role);
        history.setUpdatedByName(actorName);
        historyRepository.save(history);
    }
}
