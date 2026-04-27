package com.hospital.assistant.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "paiement")
public class Paiement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "facture_id", nullable = false)
    @JsonIgnoreProperties({"paiements", "lignes", "patient", "hospitalisation"})
    private Facture facture;
    
    @Column(precision = 10, scale = 2, nullable = false)
    private BigDecimal montant;
    
    @Column(name = "date_paiement", nullable = false)
    private LocalDateTime datePaiement;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "mode_paiement", nullable = false)
    private ModePaiement modePaiement;
    
    @Column(name = "reference_paiement", length = 100)
    private String referencePaiement;
    
    @Enumerated(EnumType.STRING)
    private StatutPaiement statut = StatutPaiement.validé;
    
    @Column(columnDefinition = "TEXT")
    private String observations;
    
    @Column(name = "date_creation")
    private LocalDateTime dateCreation = LocalDateTime.now();
    
    // Enum avec les valeurs exactes de la base de données
    public enum ModePaiement {
        espèces, carte, chèque, virement, assurance
    }
    
    public enum StatutPaiement {
        en_attente, validé, rejeté, remboursé
    }
    
    // Constructeurs
    public Paiement() {}
    
    public Paiement(Facture facture, BigDecimal montant, LocalDateTime datePaiement, ModePaiement modePaiement) {
        this.facture = facture;
        this.montant = montant;
        this.datePaiement = datePaiement;
        this.modePaiement = modePaiement;
    }
    
    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public Facture getFacture() { return facture; }
    public void setFacture(Facture facture) { this.facture = facture; }
    
    public BigDecimal getMontant() { return montant; }
    public void setMontant(BigDecimal montant) { this.montant = montant; }
    
    public LocalDateTime getDatePaiement() { return datePaiement; }
    public void setDatePaiement(LocalDateTime datePaiement) { this.datePaiement = datePaiement; }
    
    public ModePaiement getModePaiement() { return modePaiement; }
    public void setModePaiement(ModePaiement modePaiement) { this.modePaiement = modePaiement; }
    
    public String getReferencePaiement() { return referencePaiement; }
    public void setReferencePaiement(String referencePaiement) { this.referencePaiement = referencePaiement; }
    
    public StatutPaiement getStatut() { return statut; }
    public void setStatut(StatutPaiement statut) { this.statut = statut; }
    
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
    
    public LocalDateTime getDateCreation() { return dateCreation; }
    public void setDateCreation(LocalDateTime dateCreation) { this.dateCreation = dateCreation; }
}
