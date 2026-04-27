package com.hospital.assistant.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "medicament")
public class Medicament {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String nom;
    
    @Column(nullable = false)
    private Integer stock = 0;
    
    @Column(name = "prix_unitaire", precision = 10, scale = 2)
    private BigDecimal prixUnitaire;
    
    @Column(name = "seuil_alerte")
    private Integer seuilAlerte = 10;
    
    @Column(name = "date_expiration")
    private LocalDate dateExpiration;
    
    @Column(length = 100)
    private String fournisseur;
    
    // Constructeurs
    public Medicament() {}
    
    public Medicament(String nom, Integer stock) {
        this.nom = nom;
        this.stock = stock;
    }
    
    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    
    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }
    
    public BigDecimal getPrixUnitaire() { return prixUnitaire; }
    public void setPrixUnitaire(BigDecimal prixUnitaire) { this.prixUnitaire = prixUnitaire; }
    
    public Integer getSeuilAlerte() { return seuilAlerte; }
    public void setSeuilAlerte(Integer seuilAlerte) { this.seuilAlerte = seuilAlerte; }
    
    public LocalDate getDateExpiration() { return dateExpiration; }
    public void setDateExpiration(LocalDate dateExpiration) { this.dateExpiration = dateExpiration; }
    
    public String getFournisseur() { return fournisseur; }
    public void setFournisseur(String fournisseur) { this.fournisseur = fournisseur; }
    
    // Méthodes utilitaires
    public boolean isStockFaible() {
        return stock <= seuilAlerte;
    }
    
    public boolean isExpire() {
        return dateExpiration != null && dateExpiration.isBefore(LocalDate.now());
    }
    
    public String getStatutStock() {
        if (stock == 0) return "rupture";
        if (stock < 50) return "low";
        if (stock > 200) return "high";
        return "normal";
    }
}
