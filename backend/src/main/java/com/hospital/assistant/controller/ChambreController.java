package com.hospital.assistant.controller;

import com.hospital.assistant.entity.Chambre;
import com.hospital.assistant.entity.Service;
import com.hospital.assistant.repository.ChambreRepository;
import com.hospital.assistant.repository.ServiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/chambres")
@CrossOrigin(origins = "http://localhost:3000")
public class ChambreController {
    
    @Autowired
    private ChambreRepository chambreRepository;
    
    @Autowired
    private ServiceRepository serviceRepository;
    
    @GetMapping
    public ResponseEntity<List<Chambre>> getAllChambres() {
        return ResponseEntity.ok(chambreRepository.findAll());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Chambre> getChambreById(@PathVariable Long id) {
        Optional<Chambre> chambre = chambreRepository.findById(id);
        return chambre.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<Chambre> createChambre(@RequestBody ChambreRequest request) {
        Chambre chambre = new Chambre();
        chambre.setNumeroChambre(request.getNumeroChambre());
        chambre.setType(request.getType());
        chambre.setPrixParJour(new BigDecimal(request.getPrixParJour()));
        chambre.setStatut(request.getStatut());
        chambre.setEquipements(request.getEquipements());
        
        if (request.getServiceId() != null) {
            Optional<Service> service = serviceRepository.findById(request.getServiceId());
            service.ifPresent(chambre::setService);
        }
        
        Chambre savedChambre = chambreRepository.save(chambre);
        return ResponseEntity.ok(savedChambre);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Chambre> updateChambre(@PathVariable Long id, @RequestBody ChambreRequest request) {
        Optional<Chambre> optionalChambre = chambreRepository.findById(id);
        if (optionalChambre.isPresent()) {
            Chambre chambre = optionalChambre.get();
            chambre.setNumeroChambre(request.getNumeroChambre());
            chambre.setType(request.getType());
            chambre.setPrixParJour(new BigDecimal(request.getPrixParJour()));
            chambre.setStatut(request.getStatut());
            chambre.setEquipements(request.getEquipements());
            
            if (request.getServiceId() != null) {
                Optional<Service> service = serviceRepository.findById(request.getServiceId());
                service.ifPresent(chambre::setService);
            }
            
            Chambre updatedChambre = chambreRepository.save(chambre);
            return ResponseEntity.ok(updatedChambre);
        }
        return ResponseEntity.notFound().build();
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteChambre(@PathVariable Long id) {
        if (chambreRepository.existsById(id)) {
            chambreRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
    
    // Classe interne pour la requête
    public static class ChambreRequest {
        private String numeroChambre;
        private Long serviceId;
        private String type;
        private String prixParJour;
        private String statut;
        private String equipements;
        
        // Getters et setters
        public String getNumeroChambre() { return numeroChambre; }
        public void setNumeroChambre(String numeroChambre) { this.numeroChambre = numeroChambre; }
        
        public Long getServiceId() { return serviceId; }
        public void setServiceId(Long serviceId) { this.serviceId = serviceId; }
        
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        
        public String getPrixParJour() { return prixParJour; }
        public void setPrixParJour(String prixParJour) { this.prixParJour = prixParJour; }
        
        public String getStatut() { return statut; }
        public void setStatut(String statut) { this.statut = statut; }
        
        public String getEquipements() { return equipements; }
        public void setEquipements(String equipements) { this.equipements = equipements; }
    }
}
