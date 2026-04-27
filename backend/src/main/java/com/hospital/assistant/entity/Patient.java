package com.hospital.assistant.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "patient")
public class Patient {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String nom;
    
    @Column(nullable = false, length = 100)
    private String prenom;
    
    @Column(name = "date_naissance")
    private LocalDate dateNaissance;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Sexe sexe;
    
    @Column(length = 20)
    private String telephone;
    
    @Column(columnDefinition = "TEXT")
    private String adresse;
    
    @Column(length = 100)
    private String email;
    
    @Column(name = "numero_securite_sociale", unique = true, length = 15)
    private String numeroSecuriteSociale;
    
    @Column(name = "dossier_medical", columnDefinition = "TEXT")
    private String dossierMedical;
    
    @Column(name = "date_creation")
    private LocalDateTime dateCreation = LocalDateTime.now();
    
    @Enumerated(EnumType.STRING)
    private StatutPatient statut = StatutPatient.actif;
    
    // Ignorer ces relations pour éviter les boucles infinies JSON
    @OneToMany(mappedBy = "patient")
    @JsonIgnore
    private List<Hospitalisation> hospitalisations;
    
    @OneToMany(mappedBy = "patient")
    @JsonIgnore
    private List<RendezVous> rendezVous;
    
    @OneToMany(mappedBy = "patient")
    @JsonIgnore
    private List<Facture> factures;
    
    // Enum avec les valeurs exactes de la base de données
    public enum Sexe {
        M, F
    }
    
    public enum StatutPatient {
        actif, inactif, décédé
    }
    
    // Constructeurs
    public Patient() {}
    
    public Patient(String nom, String prenom, LocalDate dateNaissance, Sexe sexe) {
        this.nom = nom;
        this.prenom = prenom;
        this.dateNaissance = dateNaissance;
        this.sexe = sexe;
    }
    
    // Constructeur pour compatibilité avec l'ancien code
    public Patient(String nom, LocalDate dateNaissance, String dossierMedical) {
        this.nom = nom;
        this.dateNaissance = dateNaissance;
        this.dossierMedical = dossierMedical;
        this.sexe = Sexe.M; // Valeur par défaut
    }
    
    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    
    public String getPrenom() { return prenom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }
    
    public LocalDate getDateNaissance() { return dateNaissance; }
    public void setDateNaissance(LocalDate dateNaissance) { this.dateNaissance = dateNaissance; }
    
    public Sexe getSexe() { return sexe; }
    public void setSexe(Sexe sexe) { this.sexe = sexe; }
    
    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }
    
    public String getAdresse() { return adresse; }
    public void setAdresse(String adresse) { this.adresse = adresse; }
    
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    
    public String getNumeroSecuriteSociale() { return numeroSecuriteSociale; }
    public void setNumeroSecuriteSociale(String numeroSecuriteSociale) { this.numeroSecuriteSociale = numeroSecuriteSociale; }
    
    public String getDossierMedical() { return dossierMedical; }
    public void setDossierMedical(String dossierMedical) { this.dossierMedical = dossierMedical; }
    
    public LocalDateTime getDateCreation() { return dateCreation; }
    public void setDateCreation(LocalDateTime dateCreation) { this.dateCreation = dateCreation; }
    
    public StatutPatient getStatut() { return statut; }
    public void setStatut(StatutPatient statut) { this.statut = statut; }
    
    public List<Hospitalisation> getHospitalisations() { return hospitalisations; }
    public void setHospitalisations(List<Hospitalisation> hospitalisations) { this.hospitalisations = hospitalisations; }
    
    public List<RendezVous> getRendezVous() { return rendezVous; }
    public void setRendezVous(List<RendezVous> rendezVous) { this.rendezVous = rendezVous; }
    
    public List<Facture> getFactures() { return factures; }
    public void setFactures(List<Facture> factures) { this.factures = factures; }
    
    // Méthode utilitaire pour le nom complet
    public String getNomComplet() {
        if (prenom != null && !prenom.trim().isEmpty()) {
            return prenom + " " + nom;
        }
        return nom;
    }
}
