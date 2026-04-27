package com.hospital.assistant.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.List;

@Entity
@Table(name = "service")
public class Service {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 100)
    private String nom;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(name = "chef_service_id")
    private Long chefServiceId;
    
    @Column(length = 20)
    private String telephone;
    
    private Integer etage;
    
    @OneToMany(mappedBy = "service")
    @JsonIgnore
    private List<Chambre> chambres;
    
    @OneToMany(mappedBy = "service")
    @JsonIgnore
    private List<Medecin> medecins;
    
    // Constructeurs
    public Service() {}
    
    public Service(String nom, String description, Integer etage) {
        this.nom = nom;
        this.description = description;
        this.etage = etage;
    }
    
    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    
    public Long getChefServiceId() { return chefServiceId; }
    public void setChefServiceId(Long chefServiceId) { this.chefServiceId = chefServiceId; }
    
    public String getTelephone() { return telephone; }
    public void setTelephone(String telephone) { this.telephone = telephone; }
    
    public Integer getEtage() { return etage; }
    public void setEtage(Integer etage) { this.etage = etage; }
    
    public List<Chambre> getChambres() { return chambres; }
    public void setChambres(List<Chambre> chambres) { this.chambres = chambres; }
    
    public List<Medecin> getMedecins() { return medecins; }
    public void setMedecins(List<Medecin> medecins) { this.medecins = medecins; }
}
