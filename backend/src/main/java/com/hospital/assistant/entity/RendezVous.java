package com.hospital.assistant.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.time.LocalDateTime;

@Entity
@Table(name = "rendez_vous")
public class RendezVous {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "patient_id")
    @JsonIgnoreProperties({"rendezVous", "hospitalisations", "factures"})
    private Patient patient;
    
    @ManyToOne
    @JoinColumn(name = "medecin_id")
    @JsonIgnoreProperties({"rendezVous", "hospitalisations", "service"})
    private Medecin medecin;
    
    @Column(name = "date_rdv", nullable = false)
    private LocalDateTime dateRdv;
    
    @Column(name = "duree_prevue")
    private Integer dureePrevue = 30; // en minutes
    
    @Column(length = 255)
    private String objet;
    
    @Column(nullable = false)
    private Boolean urgence = false;
    
    @Enumerated(EnumType.STRING)
    private StatutRendezVous statut = StatutRendezVous.programmé;
    
    @Column(columnDefinition = "TEXT")
    private String observations;
    
    // Enum avec les valeurs exactes de la base de données
    public enum StatutRendezVous {
        programmé, confirmé, en_cours, terminé, annulé, reporté
    }
    
    // Constructeurs
    public RendezVous() {}
    
    public RendezVous(Patient patient, Medecin medecin, LocalDateTime dateRdv, String objet) {
        this.patient = patient;
        this.medecin = medecin;
        this.dateRdv = dateRdv;
        this.objet = objet;
    }
    
    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public Patient getPatient() { return patient; }
    public void setPatient(Patient patient) { this.patient = patient; }
    
    public Medecin getMedecin() { return medecin; }
    public void setMedecin(Medecin medecin) { this.medecin = medecin; }
    
    public LocalDateTime getDateRdv() { return dateRdv; }
    public void setDateRdv(LocalDateTime dateRdv) { this.dateRdv = dateRdv; }
    
    // Méthode pour compatibilité avec l'ancien code
    public LocalDateTime getDate() { return dateRdv; }
    public void setDate(LocalDateTime date) { this.dateRdv = date; }
    
    public Integer getDureePrevue() { return dureePrevue; }
    public void setDureePrevue(Integer dureePrevue) { this.dureePrevue = dureePrevue; }
    
    public String getObjet() { return objet; }
    public void setObjet(String objet) { this.objet = objet; }
    
    public Boolean getUrgence() { return urgence; }
    public void setUrgence(Boolean urgence) { this.urgence = urgence; }
    
    public StatutRendezVous getStatut() { return statut; }
    public void setStatut(StatutRendezVous statut) { this.statut = statut; }
    
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
}
