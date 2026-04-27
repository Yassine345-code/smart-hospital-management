package com.hospital.assistant.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "historique_commandes")
public class HistoriqueCommandes {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "texte_commande", columnDefinition = "TEXT")
    private String texteCommande;
    
    @Column(columnDefinition = "TIMESTAMP DEFAULT CURRENT_TIMESTAMP")
    private LocalDateTime timestamp;
    
    @Column(name = "utilisateur_id")
    private Long utilisateurId;
    
    @Column(columnDefinition = "TEXT")
    private String reponse;
    
    @Column(length = 50)
    private String type;
    
    // Constructeurs
    public HistoriqueCommandes() {
        this.timestamp = LocalDateTime.now();
    }
    
    public HistoriqueCommandes(String texteCommande, Long utilisateurId, String reponse, String type) {
        this.texteCommande = texteCommande;
        this.utilisateurId = utilisateurId;
        this.reponse = reponse;
        this.type = type;
        this.timestamp = LocalDateTime.now();
    }
    
    // Getters et Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getTexteCommande() { return texteCommande; }
    public void setTexteCommande(String texteCommande) { this.texteCommande = texteCommande; }
    
    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
    
    public Long getUtilisateurId() { return utilisateurId; }
    public void setUtilisateurId(Long utilisateurId) { this.utilisateurId = utilisateurId; }
    
    public String getReponse() { return reponse; }
    public void setReponse(String reponse) { this.reponse = reponse; }
    
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
}
