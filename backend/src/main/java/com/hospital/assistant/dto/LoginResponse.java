package com.hospital.assistant.dto;

public class LoginResponse {
    private boolean success;
    private String message;
    private Long userId;
    private String nom;
    private String role;
    
    // Constructeurs
    public LoginResponse() {}
    
    public LoginResponse(boolean success, String message) {
        this.success = success;
        this.message = message;
    }
    
    public LoginResponse(boolean success, String message, Long userId, String nom, String role) {
        this.success = success;
        this.message = message;
        this.userId = userId;
        this.nom = nom;
        this.role = role;
    }
    
    // Getters et Setters
    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
    
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
}
