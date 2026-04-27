package com.hospital.assistant.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "hospitalisation")
public class Hospitalisation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    @JsonIgnoreProperties({"rendezVous", "hospitalisations", "factures"})
    private Patient patient;
    
    @ManyToOne
    @JoinColumn(name = "medecin_id", nullable = false)
    @JsonIgnoreProperties({"rendezVous", "hospitalisations", "service"})
    private Medecin medecin;
    
    @ManyToOne
    @JoinColumn(name = "lit_id", nullable = false)
    @JsonIgnoreProperties({"chambre"})
    private Lit lit;
    
    @Column(name = "date_admission", nullable = false)
    private LocalDateTime dateAdmission;
    
    @Column(name = "date_sortie_prevue")
    private LocalDate dateSortiePrevue;
    
    @Column(name = "date_sortie_reelle")
    private LocalDateTime dateSortieReelle;
    
    @Column(name = "motif_admission", columnDefinition = "TEXT", nullable = false)
    private String motifAdmission;
    
    @Column(columnDefinition = "TEXT")
    private String diagnostic;
    
    @Column(columnDefinition = "TEXT")
    private String traitement;
    
    @Enumerated(EnumType.STRING)
    private StatutHospitalisation statut = StatutHospitalisation.en_cours;
    
    private Boolean urgence = false;
    
    @Column(columnDefinition = "TEXT")
    private String observations;
    
    @Column(name = "date_creation")
    private LocalDateTime dateCreation = LocalDateTime.now();
    
    @OneToMany(mappedBy = "hospitalisation")
    @JsonIgnore
    private List<Facture> factures;
    
    // Enum avec les valeurs exactes de la base de données
    public enum StatutHospitalisation {
        en_cours, sortie, transfert, décès
    }
    
    // Constructeurs
    public Hospitalisation() {}
    
    public Hospitalisation(Patient patient, Medecin medecin, Lit lit, LocalDateTime dateAdmission, String motifAdmission) {
        this.patient = patient;
        this.medecin = medecin;
        this.lit = lit;
        this.dateAdmission = dateAdmission;
        this.motifAdmission = motifAdmission;
    }
    
    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public Patient getPatient() { return patient; }
    public void setPatient(Patient patient) { this.patient = patient; }
    
    public Medecin getMedecin() { return medecin; }
    public void setMedecin(Medecin medecin) { this.medecin = medecin; }
    
    public Lit getLit() { return lit; }
    public void setLit(Lit lit) { this.lit = lit; }
    
    public LocalDateTime getDateAdmission() { return dateAdmission; }
    public void setDateAdmission(LocalDateTime dateAdmission) { this.dateAdmission = dateAdmission; }
    
    public LocalDate getDateSortiePrevue() { return dateSortiePrevue; }
    public void setDateSortiePrevue(LocalDate dateSortiePrevue) { this.dateSortiePrevue = dateSortiePrevue; }
    
    public LocalDateTime getDateSortieReelle() { return dateSortieReelle; }
    public void setDateSortieReelle(LocalDateTime dateSortieReelle) { this.dateSortieReelle = dateSortieReelle; }
    
    public String getMotifAdmission() { return motifAdmission; }
    public void setMotifAdmission(String motifAdmission) { this.motifAdmission = motifAdmission; }
    
    public String getDiagnostic() { return diagnostic; }
    public void setDiagnostic(String diagnostic) { this.diagnostic = diagnostic; }
    
    public String getTraitement() { return traitement; }
    public void setTraitement(String traitement) { this.traitement = traitement; }
    
    public StatutHospitalisation getStatut() { return statut; }
    public void setStatut(StatutHospitalisation statut) { this.statut = statut; }
    
    public Boolean getUrgence() { return urgence; }
    public void setUrgence(Boolean urgence) { this.urgence = urgence; }
    
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
    
    public LocalDateTime getDateCreation() { return dateCreation; }
    public void setDateCreation(LocalDateTime dateCreation) { this.dateCreation = dateCreation; }
    
    public List<Facture> getFactures() { return factures; }
    public void setFactures(List<Facture> factures) { this.factures = factures; }
}
