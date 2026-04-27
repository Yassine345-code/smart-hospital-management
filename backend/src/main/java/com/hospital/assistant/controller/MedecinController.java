package com.hospital.assistant.controller;

import com.hospital.assistant.entity.Medecin;
import com.hospital.assistant.entity.Service;
import com.hospital.assistant.repository.MedecinRepository;
import com.hospital.assistant.repository.ServiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/medecins")
@CrossOrigin(origins = "http://localhost:3000")
public class MedecinController {
    
    @Autowired
    private MedecinRepository medecinRepository;
    
    @Autowired
    private ServiceRepository serviceRepository;
    
    @GetMapping
    public ResponseEntity<List<Medecin>> getAllMedecins() {
        return ResponseEntity.ok(medecinRepository.findAll());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Medecin> getMedecinById(@PathVariable Long id) {
        Optional<Medecin> medecin = medecinRepository.findById(id);
        return medecin.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<Medecin> createMedecin(@RequestBody MedecinRequest request) {
        Medecin medecin = new Medecin();
        medecin.setNom(request.getNom());
        medecin.setPrenom(request.getPrenom());
        medecin.setSpecialite(request.getSpecialite());
        medecin.setTelephone(request.getTelephone());
        medecin.setEmail(request.getEmail());
        medecin.setNumeroOrdre(request.getNumeroOrdre());
        medecin.setStatut(Medecin.StatutMedecin.valueOf(request.getStatut())); // Conversion enum
        
        if (request.getServiceId() != null) {
            Optional<Service> service = serviceRepository.findById(request.getServiceId());
            service.ifPresent(medecin::setService);
        }
        
        Medecin savedMedecin = medecinRepository.save(medecin);
        return ResponseEntity.ok(savedMedecin);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Medecin> updateMedecin(@PathVariable Long id, @RequestBody MedecinRequest request) {
        Optional<Medecin> optionalMedecin = medecinRepository.findById(id);
        if (optionalMedecin.isPresent()) {
            Medecin medecin = optionalMedecin.get();
            medecin.setNom(request.getNom());
            medecin.setPrenom(request.getPrenom());
            medecin.setSpecialite(request.getSpecialite());
            medecin.setTelephone(request.getTelephone());
            medecin.setEmail(request.getEmail());
            medecin.setNumeroOrdre(request.getNumeroOrdre());
            medecin.setStatut(Medecin.StatutMedecin.valueOf(request.getStatut()));
            
            if (request.getServiceId() != null) {
                Optional<Service> service = serviceRepository.findById(request.getServiceId());
                service.ifPresent(medecin::setService);
            }
            
            Medecin updatedMedecin = medecinRepository.save(medecin);
            return ResponseEntity.ok(updatedMedecin);
        }
        return ResponseEntity.notFound().build();
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMedecin(@PathVariable Long id) {
        if (medecinRepository.existsById(id)) {
            medecinRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
    
    // Classe interne pour la requête
    public static class MedecinRequest {
        private String nom;
        private String prenom;
        private String specialite;
        private Long serviceId;
        private String telephone;
        private String email;
        private String numeroOrdre;
        private String statut;
        
        // Getters et setters
        public String getNom() { return nom; }
        public void setNom(String nom) { this.nom = nom; }
        
        public String getPrenom() { return prenom; }
        public void setPrenom(String prenom) { this.prenom = prenom; }
        
        public String getSpecialite() { return specialite; }
        public void setSpecialite(String specialite) { this.specialite = specialite; }
        
        public Long getServiceId() { return serviceId; }
        public void setServiceId(Long serviceId) { this.serviceId = serviceId; }
        
        public String getTelephone() { return telephone; }
        public void setTelephone(String telephone) { this.telephone = telephone; }
        
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        
        public String getNumeroOrdre() { return numeroOrdre; }
        public void setNumeroOrdre(String numeroOrdre) { this.numeroOrdre = numeroOrdre; }
        
        public String getStatut() { return statut; }
        public void setStatut(String statut) { this.statut = statut; }
    }
}
