package com.grampanchayat.cms.controller;

import com.grampanchayat.cms.dto.AdminRegisterRequest;
import com.grampanchayat.cms.dto.AuthRequest;
import com.grampanchayat.cms.dto.AuthResponse;
import com.grampanchayat.cms.dto.CitizenRegisterRequest;
import com.grampanchayat.cms.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/citizen/register")
    public ResponseEntity<AuthResponse> registerCitizen(@Valid @RequestBody CitizenRegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.registerCitizen(request));
    }

    @PostMapping("/citizen/login")
    public ResponseEntity<AuthResponse> loginCitizen(@Valid @RequestBody AuthRequest request) {
        return ResponseEntity.ok(authService.loginCitizen(request));
    }

    @PostMapping("/admin/login")
    public ResponseEntity<AuthResponse> loginAdmin(@Valid @RequestBody AuthRequest request) {
        return ResponseEntity.ok(authService.loginAdmin(request));
    }

    @PostMapping("/admin/register")
    public ResponseEntity<AuthResponse> registerAdmin(@Valid @RequestBody AdminRegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.registerAdmin(request));
    }
}
