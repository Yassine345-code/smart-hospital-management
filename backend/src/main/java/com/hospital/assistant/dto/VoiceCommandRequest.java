package com.hospital.assistant.dto;

public class VoiceCommandRequest {
    private String commande;
    private Long utilisateurId;
    
    // Constructeurs
    public VoiceCommandRequest() {}
    
    public VoiceCommandRequest(String commande, Long utilisateurId) {
        this.commande = commande;
        this.utilisateurId = utilisateurId;
    }
    
    // Getters et Setters
    public String getCommande() { return commande; }
    public void setCommande(String commande) { this.commande = commande; }
    
    public Long getUtilisateurId() { return utilisateurId; }
    public void setUtilisateurId(Long utilisateurId) { this.utilisateurId = utilisateurId; }
}
