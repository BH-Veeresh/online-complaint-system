package com.grampanchayat.cms;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@ActiveProfiles("test")
class GramPanchayatCmsTests {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private ObjectMapper objectMapper;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        this.mockMvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(SecurityMockMvcConfigurers.springSecurity())
                .build();
    }

    private Long findPanchayatIdByCode(String officeCode) throws Exception {
        MvcResult result = mockMvc.perform(get("/api/public/panchayats"))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        for (JsonNode gp : root) {
            if (officeCode.equalsIgnoreCase(gp.get("officeCode").asText())) {
                return gp.get("id").asLong();
            }
        }
        throw new IllegalStateException("Panchayat not found: " + officeCode);
    }

    @Test
    void fullCitizenAndAdminComplaintWorkflowWorksEndToEnd() throws Exception {
        Long rampuraId = findPanchayatIdByCode("GP-OFF-101");
        Long hosahalliId = findPanchayatIdByCode("GP-OFF-102");

        // 1. Register citizen directly
        String registerPayload = """
            {
              "panchayatId": %d,
              "fullName": "Kiran Shetty",
              "mobileNumber": "9811223344",
              "email": "kiran.shetty@example.com",
              "password": "Password@123",
              "villageName": "Rampura",
              "address": "Ward 4, Near Post Office, Rampura"
            }
            """.formatted(rampuraId);

        MvcResult regResult = mockMvc.perform(post("/api/auth/citizen/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.role").value("CITIZEN"))
                .andExpect(jsonPath("$.panchayatCode").value("GP-OFF-101"))
                .andReturn();

        String citizenToken = objectMapper.readTree(regResult.getResponse().getContentAsString())
                .get("token").asText();

        // 2. Citizen cannot access admin routes
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + citizenToken))
                .andExpect(status().isForbidden());

        // 3. Citizen cannot submit without photo, and succeeds when photo is uploaded to Rampura GP
        mockMvc.perform(multipart("/api/citizen/complaints")
                        .param("panchayatId", String.valueOf(rampuraId))
                        .param("categoryId", "3")
                        .param("title", "Broken pole near Ward 4 junction")
                        .param("description", "The street light pole is tilted and the bulb has not worked for 5 days.")
                        .param("villageName", "Rampura")
                        .param("locationDetails", "Ward 4 Main Cross")
                        .header("Authorization", "Bearer " + citizenToken))
                .andExpect(status().isBadRequest());

        MockMultipartFile photo = new MockMultipartFile(
                "photo", "street-light.png", "image/png", new byte[]{1, 2, 3, 4});

        MvcResult submitResult = mockMvc.perform(multipart("/api/citizen/complaints")
                        .file(photo)
                        .param("panchayatId", String.valueOf(rampuraId))
                        .param("categoryId", "3")
                        .param("title", "Broken pole near Ward 4 junction")
                        .param("description", "The street light pole is tilted and the bulb has not worked for 5 days.")
                        .param("villageName", "Rampura")
                        .param("locationDetails", "Ward 4 Main Cross")
                        .header("Authorization", "Bearer " + citizenToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.complaintCode", startsWith("GP-")))
                .andExpect(jsonPath("$.status").value("SUBMITTED"))
                .andExpect(jsonPath("$.panchayatCode").value("GP-OFF-101"))
                .andReturn();

        JsonNode createdNode = objectMapper.readTree(submitResult.getResponse().getContentAsString());
        String complaintCode = createdNode.get("complaintCode").asText();

        // 4. Another citizen cannot view this complaint
        String otherLoginPayload = """
            { "identifier": "ananya.rao@example.com", "password": "Citizen@123" }
            """;
        MvcResult otherLogin = mockMvc.perform(post("/api/auth/citizen/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(otherLoginPayload))
                .andExpect(status().isOk())
                .andReturn();
        String otherToken = objectMapper.readTree(otherLogin.getResponse().getContentAsString())
                .get("token").asText();

        mockMvc.perform(get("/api/citizen/complaints/" + complaintCode)
                        .header("Authorization", "Bearer " + otherToken))
                .andExpect(status().isForbidden());

        // 5. Cross-office admin (Hosahalli) cannot view or modify Rampura complaint
        MvcResult hosahalliLogin = mockMvc.perform(post("/api/auth/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "panchayatId": %d, "identifier": "admin.hosahalli", "password": "Admin@123" }
                            """.formatted(hosahalliId)))
                .andExpect(status().isOk())
                .andReturn();
        String hosahalliToken = objectMapper.readTree(hosahalliLogin.getResponse().getContentAsString())
                .get("token").asText();

        mockMvc.perform(get("/api/admin/complaints/" + complaintCode)
                        .header("Authorization", "Bearer " + hosahalliToken))
                .andExpect(status().isForbidden());

        // 6. Rampura admin logs in and executes Verify -> Assign -> Resolve workflow
        String adminLoginPayload = """
            { "panchayatId": %d, "identifier": "admin.rampura", "password": "Admin@123" }
            """.formatted(rampuraId);
        MvcResult adminLogin = mockMvc.perform(post("/api/auth/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(adminLoginPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("ADMIN"))
                .andExpect(jsonPath("$.panchayatCode").value("GP-OFF-101"))
                .andReturn();
        String adminToken = objectMapper.readTree(adminLogin.getResponse().getContentAsString())
                .get("token").asText();

        // Step order enforcement: cannot assign or update status before verifying
        mockMvc.perform(put("/api/admin/complaints/" + complaintCode + "/assign")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "departmentId": 3, "officialId": 4, "remarks": "Skipping verify." }
                            """))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/admin/complaints/" + complaintCode + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "status": "IN_PROGRESS", "remarks": "Skipping verify and assign." }
                            """))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/admin/complaints/" + complaintCode + "/verify")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "accepted": true, "remarks": "Verified Ward 4 location." }
                            """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("VERIFIED"));

        // Citizen receives acceptance notification with application number and thank-you message
        mockMvc.perform(get("/api/citizen/notifications")
                        .header("Authorization", "Bearer " + citizenToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadCount", greaterThanOrEqualTo(1)))
                .andExpect(jsonPath("$.notifications[0].complaintCode").value(complaintCode))
                .andExpect(jsonPath("$.notifications[0].message",
                        containsString("Your application number : " + complaintCode + " is submitted. Thank you for your step, we sincerely consider your complaint. Thank you!")));

        // Step order enforcement: cannot update status before assigning department/official
        mockMvc.perform(put("/api/admin/complaints/" + complaintCode + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "status": "IN_PROGRESS", "remarks": "Skipping assign." }
                            """))
                .andExpect(status().isBadRequest());

        mockMvc.perform(put("/api/admin/complaints/" + complaintCode + "/assign")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "departmentId": 3, "officialId": 4, "remarks": "Forwarded to lineman." }
                            """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ASSIGNED"));

        // Cannot mark Resolved without uploading result / resolved photograph
        mockMvc.perform(put("/api/admin/complaints/" + complaintCode + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "status": "RESOLVED", "resolutionRemarks": "Replaced LED fixture and secured pole." }
                            """))
                .andExpect(status().isBadRequest());

        // Atomic resolve with required result photograph succeeds
        MockMultipartFile resolvedPhoto = new MockMultipartFile(
                "photo", "resolved-light.png", "image/png", new byte[]{5, 6, 7, 8});
        MvcResult resolvedPhotoRes = mockMvc.perform(multipart("/api/admin/complaints/" + complaintCode + "/resolve")
                        .file(resolvedPhoto)
                        .param("resolutionRemarks", "Replaced LED fixture and secured pole.")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RESOLVED"))
                .andExpect(jsonPath("$.resolvedAt").isNotEmpty())
                .andExpect(jsonPath("$.resolvedImagePath", endsWith(".png")))
                .andReturn();

        String resolvedFilename = objectMapper.readTree(resolvedPhotoRes.getResponse().getContentAsString())
                .get("resolvedImagePath").asText();

        mockMvc.perform(get("/api/files/" + resolvedFilename)
                        .header("Authorization", "Bearer " + citizenToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/files/" + resolvedFilename)
                        .header("Authorization", "Bearer " + hosahalliToken))
                .andExpect(status().isForbidden());

        // 7. Citizen submits feedback after resolution
        mockMvc.perform(post("/api/citizen/complaints/" + complaintCode + "/feedback")
                        .header("Authorization", "Bearer " + citizenToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "rating": 5, "message": "Quick and satisfactory street light repair." }
                            """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.rating").value(5));

        // 8. Admin reports endpoint reflects Rampura office database counts and rankings
        mockMvc.perform(get("/api/admin/reports")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.summary.totalComplaints", greaterThanOrEqualTo(5)))
                .andExpect(jsonPath("$.categoryBreakdown", not(empty())))
                .andExpect(jsonPath("$.panchayatRankings", not(empty())));

        // 9. Public complaint tracker returns sanitized status without citizen PII
        mockMvc.perform(get("/api/public/complaints/track")
                        .param("complaintId", complaintCode))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.complaintCode").value(complaintCode))
                .andExpect(jsonPath("$.panchayatCode").value("GP-OFF-101"))
                .andExpect(jsonPath("$.status").value("RESOLVED"))
                .andExpect(jsonPath("$.citizenEmail").doesNotExist())
                .andExpect(jsonPath("$.citizenMobile").doesNotExist());

        // 10. Citizen login with mobile number and invalid upload rejection
        mockMvc.perform(post("/api/auth/citizen/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "identifier": "9811223344", "password": "Password@123" }
                            """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.role").value("CITIZEN"));

        MockMultipartFile invalidFile = new MockMultipartFile(
                "photo", "script.txt", "text/plain", "not-an-image".getBytes());
        mockMvc.perform(multipart("/api/citizen/complaints")
                        .file(invalidFile)
                        .param("panchayatId", String.valueOf(rampuraId))
                        .param("categoryId", "1")
                        .param("title", "Water leak near checkpost")
                        .param("description", "Testing file validation for non-image attachments.")
                        .param("villageName", "Rampura")
                        .param("locationDetails", "Checkpost Road")
                        .header("Authorization", "Bearer " + citizenToken))
                .andExpect(status().isBadRequest());
    }

    @Test
    void multiOfficeSecurityRankingsAndBulkOfficialsWorkCorrectly() throws Exception {
        Long rampuraId = findPanchayatIdByCode("GP-OFF-101");
        Long hosahalliId = findPanchayatIdByCode("GP-OFF-102");

        // 1. Login error messages identify only the mismatched field without leaking assigned office
        mockMvc.perform(post("/api/auth/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "panchayatId": %d, "identifier": "unknown.admin", "password": "Admin@123" }
                            """.formatted(rampuraId)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Incorrect username or official email."));

        mockMvc.perform(post("/api/auth/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "panchayatId": %d, "identifier": "admin.rampura", "password": "WrongPassword" }
                            """.formatted(rampuraId)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Incorrect password."));

        mockMvc.perform(post("/api/auth/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "panchayatId": %d, "identifier": "admin.rampura", "password": "Admin@123" }
                            """.formatted(hosahalliId)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Selected Gram Panchayat office is incorrect for this account."));

        // 2. Only one admin login allowed per Gram Panchayat office
        mockMvc.perform(post("/api/auth/admin/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                              "fullName": "Second Official",
                              "designation": "Secretary",
                              "mobileNumber": "9888811122",
                              "username": "admin.second.rampura",
                              "email": "second.rampura@gpportal.gov.in",
                              "password": "Password@123",
                              "officeMode": "existing",
                              "panchayatId": %d
                            }
                            """.formatted(rampuraId)))
                .andExpect(status().isConflict());

        // 3. Register new Gram Panchayat office with admin via self-registration
        mockMvc.perform(post("/api/auth/admin/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                              "fullName": "Divya Bharathi",
                              "designation": "PDO",
                              "mobileNumber": "9888822233",
                              "username": "admin.nelamangala",
                              "email": "nelamangala.admin@gpportal.gov.in",
                              "password": "Password@123",
                              "officeMode": "new",
                              "officeCode": "GP-OFF-106",
                              "officeName": "Nelamangala Rural GP",
                              "taluk": "Nelamangala",
                              "district": "Bengaluru Rural",
                              "officeAddress": "Main Road, Nelamangala Rural Bhavan"
                            }
                            """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.panchayatCode").value("GP-OFF-106"));

        // 4. Duplicate check endpoints detect registered records
        mockMvc.perform(get("/api/public/check-admin")
                        .param("username", "admin.nelamangala")
                        .param("panchayatId", String.valueOf(rampuraId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.usernameExists").value(true))
                .andExpect(jsonPath("$.officeHasAdmin").value(true));

        // 5. Public rankings & stats include new office and sorted percentages
        mockMvc.perform(get("/api/public/panchayats/rankings"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].rank").value(1))
                .andExpect(jsonPath("$[0].officeCode").value("GP-OFF-103"));

        // 6. Bulk add N officials to a department as logged-in admin
        MvcResult loginRes = mockMvc.perform(post("/api/auth/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "panchayatId": %d, "identifier": "admin.rampura", "password": "Admin@123" }
                            """.formatted(rampuraId)))
                .andExpect(status().isOk())
                .andReturn();
        String rampuraToken = objectMapper.readTree(loginRes.getResponse().getContentAsString())
                .get("token").asText();

        mockMvc.perform(post("/api/admin/officials/bulk")
                        .header("Authorization", "Bearer " + rampuraToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            {
                              "departmentId": 1,
                              "officials": [
                                {
                                  "fullName": "Mohan Kumar",
                                  "designation": "Pump Operator",
                                  "mobileNumber": "9777711101",
                                  "email": "mohan.op@gpportal.gov.in"
                                },
                                {
                                  "fullName": "Deepa Rani",
                                  "designation": "Quality Technician",
                                  "mobileNumber": "9777711102",
                                  "email": "deepa.tech@gpportal.gov.in"
                                }
                              ]
                            }
                            """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$", hasSize(2)));

        // 7. CORS accepts 127.0.0.1 and IPv6 loopback origins for POST login requests
        mockMvc.perform(post("/api/auth/citizen/login")
                        .header("Origin", "http://127.0.0.1:5173")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "identifier": "ananya.rao@example.com", "password": "Citizen@123" }
                            """))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/auth/admin/login")
                        .header("Origin", "http://[::1]:5173")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                            { "panchayatId": %d, "identifier": "admin.rampura", "password": "Admin@123" }
                            """.formatted(rampuraId)))
                .andExpect(status().isOk());
    }
}
