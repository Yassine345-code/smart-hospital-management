package com.hospital.assistant.dto;

public class BlocStatistiques {
    private String service;
    private Long disponibles;
    private Long total;
    
    // Constructeurs
    public BlocStatistiques() {}
    
    public BlocStatistiques(String service, Long disponibles, Long total) {
        this.service = service;
        this.disponibles = disponibles;
        this.total = total;
    }
    
    // Getters et Setters
    public String getService() { return service; }
    public void setService(String service) { this.service = service; }
    
    public Long getDisponibles() { return disponibles; }
    public void setDisponibles(Long disponibles) { this.disponibles = disponibles; }
    
    public Long getTotal() { return total; }
    public void setTotal(Long total) { this.total = total; }
    
    // Méthodes utilitaires
    public String getBloc() { return service; }
    public void setBloc(String bloc) { this.service = bloc; }
}
