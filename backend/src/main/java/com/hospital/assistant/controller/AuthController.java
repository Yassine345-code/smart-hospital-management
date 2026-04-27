package com.hospital.assistant.controller;

import com.hospital.assistant.dto.LoginRequest;
import com.hospital.assistant.dto.LoginResponse;
import com.hospital.assistant.dto.RegisterRequest;
import com.hospital.assistant.dto.RegisterResponse;
import com.hospital.assistant.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {
    
    @Autowired
    private AuthService authService;
    
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest loginRequest) {
        LoginResponse response = authService.authenticate(loginRequest);
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(@RequestBody RegisterRequest registerRequest) {
        RegisterResponse response = authService.register(registerRequest);
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/check-nom/{nom}")
    public ResponseEntity<Boolean> checkNomDisponible(@PathVariable String nom) {
        boolean disponible = authService.isNomDisponible(nom);
        return ResponseEntity.ok(disponible);
    }
}
