package com.hospital.assistant.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.List;

@Entity
@Table(name = "medecin")
public class Medecin {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String nom;
    
    @Column(nullable = false, length = 100)
    private String prenom;
    
    @Column(length = 100)
    private String specialite;
    
    @ManyToOne
    @JoinColumn(name = "service_id")
    @JsonIgnore // Éviter la sérialisation du service pour simplifier
    private Service service;
    
    @Column(length = 20)
    private String telephone;
    
    @Column(length = 100)
    private String email;
    
    @Column(name = "numero_ordre", unique = true, length = 20)
    private String numeroOrdre;
    
    @Enumerated(EnumType.STRING)
    private StatutMedecin statut = StatutMedecin.actif;
    
    // Ignorer ces relations pour éviter les boucles infinies JSON
    @OneToMany(mappedBy = "medecin")
    @JsonIgnore
    private List<Hospitalisation> hospitalisations;
    
    @OneToMany(mappedBy = "medecin")
    @JsonIgnore
    private List<RendezVous> rendezVous;
    
    // Enum avec les valeurs exactes de la base de données
    public enum StatutMedecin {
        actif, congé, inactif
    }
    
    // Constructeurs
    public Medecin() {}
    
    public Medecin(String nom, String prenom, String specialite) {
        this.nom = nom;
        this.prenom = prenom;
        this.specialite = specialite;
    }
    
    // Constructeur pour compatibilité avec l'ancien code
    public Medecin(String nom, String specialite) {
        this.nom = nom;
        this.specialite = specialite;
    }
    
    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    
    public String getPrenom() { return prenom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }
    
    public String getSpecialite() { return specialite; }
    public void setSpecialite(String specialite) { this.specialite = specialite; }
    
    public Service getService() { return service; }
    public void setService(Service service) { this.service = service; }
    
    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }
    
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    
    public String getNumeroOrdre() { return numeroOrdre; }
    public void setNumeroOrdre(String numeroOrdre) { this.numeroOrdre = numeroOrdre; }
    
    public StatutMedecin getStatut() { return statut; }
    public void setStatut(StatutMedecin statut) { this.statut = statut; }
    
    public List<Hospitalisation> getHospitalisations() { return hospitalisations; }
    public void setHospitalisations(List<Hospitalisation> hospitalisations) { this.hospitalisations = hospitalisations; }
    
    public List<RendezVous> getRendezVous() { return rendezVous; }
    public void setRendezVous(List<RendezVous> rendezVous) { this.rendezVous = rendezVous; }
    
    // Méthode utilitaire pour le nom complet
    public String getNomComplet() {
        if (prenom != null && !prenom.trim().isEmpty()) {
            return "Dr. " + prenom + " " + nom;
        }
        return "Dr. " + nom;
    }
}
