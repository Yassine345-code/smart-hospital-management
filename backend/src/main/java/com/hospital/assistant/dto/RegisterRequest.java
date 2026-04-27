package com.hospital.assistant.dto;

public class RegisterRequest {
    private String nom;
    private String motDePasse;
    private String confirmMotDePasse;
    private String role;
    private String email;
    private String telephone;

    // Constructeurs
    public RegisterRequest() {}

    public RegisterRequest(String nom, String motDePasse, String confirmMotDePasse, String role) {
        this.nom = nom;
        this.motDePasse = motDePasse;
        this.confirmMotDePasse = confirmMotDePasse;
        this.role = role;
    }

    // Getters et Setters
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getMotDePasse() { return motDePasse; }
    public void setMotDePasse(String motDePasse) { this.motDePasse = motDePasse; }

    public String getConfirmMotDePasse() { return confirmMotDePasse; }
    public void setConfirmMotDePasse(String confirmMotDePasse) { this.confirmMotDePasse = confirmMotDePasse; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }
}
