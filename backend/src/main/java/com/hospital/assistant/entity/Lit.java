package com.hospital.assistant.entity;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "lit")
public class Lit {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, length = 10)
    private String numero;
    
    @ManyToOne
    @JoinColumn(name = "chambre_id")
    @JsonIgnoreProperties({"lits", "service"})
    private Chambre chambre;
    
    @Enumerated(EnumType.STRING)
    private StatutLit statut = StatutLit.disponible;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "type_lit")
    private TypeLit typeLit = TypeLit.standard;
    
    // Enum avec les valeurs exactes de la base de données
    public enum StatutLit {
        disponible, occupé, maintenance, nettoyage
    }
    
    public enum TypeLit {
        standard, électrique, soins_intensifs
    }
    
    // Constructeurs
    public Lit() {}
    
    public Lit(String numero, Chambre chambre, StatutLit statut, TypeLit typeLit) {
        this.numero = numero;
        this.chambre = chambre;
        this.statut = statut;
        this.typeLit = typeLit;
    }
    
    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }
    
    public Chambre getChambre() { return chambre; }
    public void setChambre(Chambre chambre) { this.chambre = chambre; }
    
    public StatutLit getStatut() { return statut; }
    public void setStatut(StatutLit statut) { this.statut = statut; }
    
    public TypeLit getTypeLit() { return typeLit; }
    public void setTypeLit(TypeLit typeLit) { this.typeLit = typeLit; }
}
