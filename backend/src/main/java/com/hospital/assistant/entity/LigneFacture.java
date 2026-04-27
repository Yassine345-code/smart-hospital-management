package com.hospital.assistant.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.math.BigDecimal;

@Entity
@Table(name = "ligne_facture")
public class LigneFacture {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "facture_id", nullable = false)
    @JsonIgnore
    private Facture facture;
    
    @Column(nullable = false, length = 255)
    private String description;
    
    @Column(nullable = false)
    private Integer quantite = 1;
    
    @Column(name = "prix_unitaire", precision = 10, scale = 2, nullable = false)
    private BigDecimal prixUnitaire;
    
    @Column(name = "montant_total", precision = 10, scale = 2, nullable = false)
    private BigDecimal montantTotal;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "type_prestation", nullable = false)
    private TypePrestation typePrestation;
    
    public enum TypePrestation {
        HOSPITALISATION, CONSULTATION, MEDICAMENT, EXAMEN, AUTRE
    }
    
    // Constructeurs
    public LigneFacture() {}
    
    public LigneFacture(Facture facture, String description, Integer quantite, BigDecimal prixUnitaire, TypePrestation typePrestation) {
        this.facture = facture;
        this.description = description;
        this.quantite = quantite;
        this.prixUnitaire = prixUnitaire;
        this.typePrestation = typePrestation;
        this.montantTotal = prixUnitaire.multiply(new BigDecimal(quantite));
    }
    
    // Méthode utilitaire
    public void calculerMontantTotal() {
        if (this.prixUnitaire != null && this.quantite != null) {
            this.montantTotal = this.prixUnitaire.multiply(new BigDecimal(this.quantite));
        }
    }
    
    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public Facture getFacture() { return facture; }
    public void setFacture(Facture facture) { this.facture = facture; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    
    public Integer getQuantite() { return quantite; }
    public void setQuantite(Integer quantite) { 
        this.quantite = quantite;
        calculerMontantTotal();
    }
    
    public BigDecimal getPrixUnitaire() { return prixUnitaire; }
    public void setPrixUnitaire(BigDecimal prixUnitaire) { 
        this.prixUnitaire = prixUnitaire;
        calculerMontantTotal();
    }
    
    public BigDecimal getMontantTotal() { return montantTotal; }
    public void setMontantTotal(BigDecimal montantTotal) { this.montantTotal = montantTotal; }
    
    public TypePrestation getTypePrestation() { return typePrestation; }
    public void setTypePrestation(TypePrestation typePrestation) { this.typePrestation = typePrestation; }
}
