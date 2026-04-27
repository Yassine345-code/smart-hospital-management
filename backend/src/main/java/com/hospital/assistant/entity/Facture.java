package com.hospital.assistant.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "facture")
public class Facture {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "numero_facture", unique = true, nullable = false, length = 20)
    private String numeroFacture;
    
    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    @JsonIgnoreProperties({"rendezVous", "hospitalisations", "factures"})
    private Patient patient;
    
    @ManyToOne
    @JoinColumn(name = "hospitalisation_id")
    @JsonIgnoreProperties({"patient", "medecin", "lit", "factures"})
    private Hospitalisation hospitalisation;
    
    @Column(name = "date_facture", nullable = false)
    private LocalDate dateFacture;
    
    @Column(name = "date_echeance", nullable = false)
    private LocalDate dateEcheance;
    
    @Column(name = "montant_ht", precision = 10, scale = 2)
    private BigDecimal montantHT = BigDecimal.ZERO;
    
    @Column(name = "taux_tva", precision = 5, scale = 2)
    private BigDecimal tauxTVA = new BigDecimal("20.00");
    
    @Column(name = "montant_tva", precision = 10, scale = 2)
    private BigDecimal montantTVA = BigDecimal.ZERO;
    
    @Column(name = "montant_ttc", precision = 10, scale = 2)
    private BigDecimal montantTTC = BigDecimal.ZERO;
    
    @Enumerated(EnumType.STRING)
    private StatutFacture statut = StatutFacture.brouillon;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "type_facture")
    private TypeFacture typeFacture;
    
    @Column(columnDefinition = "TEXT")
    private String observations;
    
    @Column(name = "date_creation")
    private LocalDateTime dateCreation = LocalDateTime.now();
    
    @OneToMany(mappedBy = "facture", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonIgnore
    private List<LigneFacture> lignes;
    
    @OneToMany(mappedBy = "facture", fetch = FetchType.LAZY)
    @JsonIgnore
    private List<Paiement> paiements;
    
    // Enum avec les valeurs exactes de la base de données
    public enum StatutFacture {
        brouillon, envoyée, payée, en_retard, annulée, en_cours, partiellement_payée
    }
    
    public enum TypeFacture {
        hospitalisation, consultation, urgence, autre
    }
    
    // Constructeurs
    public Facture() {}
    
    public Facture(String numeroFacture, Patient patient, LocalDate dateFacture, LocalDate dateEcheance, TypeFacture typeFacture) {
        this.numeroFacture = numeroFacture;
        this.patient = patient;
        this.dateFacture = dateFacture;
        this.dateEcheance = dateEcheance;
        this.typeFacture = typeFacture;
    }
    
    // Méthodes utilitaires
    public void calculerMontants() {
        if (lignes != null && !lignes.isEmpty()) {
            montantHT = lignes.stream()
                .map(LigneFacture::getMontantTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
            
            montantTVA = montantHT.multiply(tauxTVA).divide(new BigDecimal("100"));
            montantTTC = montantHT.add(montantTVA);
        }
    }
    
    @JsonProperty("montantPaye")
    public BigDecimal getMontantPaye() {
        if (paiements != null && !paiements.isEmpty()) {
            return paiements.stream()
                .filter(p -> p.getStatut() == Paiement.StatutPaiement.validé)
                .map(Paiement::getMontant)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        }
        return BigDecimal.ZERO;
    }

    @JsonProperty("montantRestant")
    public BigDecimal getMontantRestant() {
        return montantTTC.subtract(getMontantPaye());
    }
    
    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getNumeroFacture() { return numeroFacture; }
    public void setNumeroFacture(String numeroFacture) { this.numeroFacture = numeroFacture; }
    
    public Patient getPatient() { return patient; }
    public void setPatient(Patient patient) { this.patient = patient; }
    
    public Hospitalisation getHospitalisation() { return hospitalisation; }
    public void setHospitalisation(Hospitalisation hospitalisation) { this.hospitalisation = hospitalisation; }
    
    public LocalDate getDateFacture() { return dateFacture; }
    public void setDateFacture(LocalDate dateFacture) { this.dateFacture = dateFacture; }
    
    public LocalDate getDateEcheance() { return dateEcheance; }
    public void setDateEcheance(LocalDate dateEcheance) { this.dateEcheance = dateEcheance; }
    
    public BigDecimal getMontantHT() { return montantHT; }
    public void setMontantHT(BigDecimal montantHT) { this.montantHT = montantHT; }
    
    public BigDecimal getTauxTVA() { return tauxTVA; }
    public void setTauxTVA(BigDecimal tauxTVA) { this.tauxTVA = tauxTVA; }
    
    public BigDecimal getMontantTVA() { return montantTVA; }
    public void setMontantTVA(BigDecimal montantTVA) { this.montantTVA = montantTVA; }
    
    public BigDecimal getMontantTTC() { return montantTTC; }
    public void setMontantTTC(BigDecimal montantTTC) { this.montantTTC = montantTTC; }
    
    public StatutFacture getStatut() { return statut; }
    public void setStatut(StatutFacture statut) { this.statut = statut; }
    
    public TypeFacture getTypeFacture() { return typeFacture; }
    public void setTypeFacture(TypeFacture typeFacture) { this.typeFacture = typeFacture; }
    
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
    
    public LocalDateTime getDateCreation() { return dateCreation; }
    public void setDateCreation(LocalDateTime dateCreation) { this.dateCreation = dateCreation; }
    
    public List<LigneFacture> getLignes() { return lignes; }
    public void setLignes(List<LigneFacture> lignes) { this.lignes = lignes; }
    
    public List<Paiement> getPaiements() { return paiements; }
    public void setPaiements(List<Paiement> paiements) { this.paiements = paiements; }
}
