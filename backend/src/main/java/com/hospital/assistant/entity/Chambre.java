package com.hospital.assistant.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.List;

@Entity
@Table(name = "chambre")
public class Chambre {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "numero_chambre", nullable = false, unique = true)
    private String numeroChambre;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "service_id")
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    private Service service;
    
    @Column(name = "type")
    private String type; // simple, double, vip, soins_intensifs
    
    @Column(name = "prix_par_jour", precision = 10, scale = 2)
    private BigDecimal prixParJour;
    
    @Column(name = "statut")
    private String statut; // disponible, occupée, maintenance, nettoyage
    
    @Column(name = "equipements", columnDefinition = "TEXT")
    private String equipements;
    
    @OneToMany(mappedBy = "chambre", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonIgnoreProperties({"chambre"})
    private List<Lit> lits;
    
    // Constructeurs
    public Chambre() {}
    
    public Chambre(String numeroChambre, Service service, String type, BigDecimal prixParJour, String statut) {
        this.numeroChambre = numeroChambre;
        this.service = service;
        this.type = type;
        this.prixParJour = prixParJour;
        this.statut = statut;
    }
    
    // Getters et setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getNumeroChambre() { return numeroChambre; }
    public void setNumeroChambre(String numeroChambre) { this.numeroChambre = numeroChambre; }
    
    public Service getService() { return service; }
    public void setService(Service service) { this.service = service; }
    
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    
    public BigDecimal getPrixParJour() { return prixParJour; }
    public void setPrixParJour(BigDecimal prixParJour) { this.prixParJour = prixParJour; }
    
    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }
    
    public String getEquipements() { return equipements; }
    public void setEquipements(String equipements) { this.equipements = equipements; }
    
    public List<Lit> getLits() { return lits; }
    public void setLits(List<Lit> lits) { this.lits = lits; }
}
