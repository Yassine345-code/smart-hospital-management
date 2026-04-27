package com.hospital.assistant.controller;

import com.hospital.assistant.entity.Service;
import com.hospital.assistant.entity.Medecin;
import com.hospital.assistant.repository.ServiceRepository;
import com.hospital.assistant.repository.MedecinRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/services")
@CrossOrigin(origins = "http://localhost:3000")
public class ServiceController {
    
    @Autowired
    private ServiceRepository serviceRepository;
    
    @Autowired
    private MedecinRepository medecinRepository;
    
    @GetMapping
    public ResponseEntity<List<Service>> getAllServices() {
        return ResponseEntity.ok(serviceRepository.findAll());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Service> getServiceById(@PathVariable Long id) {
        Optional<Service> service = serviceRepository.findById(id);
        return service.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<Service> createService(@RequestBody ServiceRequest request) {
        Service service = new Service();
        service.setNom(request.getNom());
        service.setDescription(request.getDescription());
        service.setTelephone(request.getTelephone());
        if (request.getEtage() != null) {
            service.setEtage(Integer.parseInt(request.getEtage())); // Conversion String vers Integer
        }
        
        if (request.getChefServiceId() != null) {
            service.setChefServiceId(request.getChefServiceId()); // Utiliser setChefServiceId au lieu de setChefService
        }
        
        Service savedService = serviceRepository.save(service);
        return ResponseEntity.ok(savedService);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Service> updateService(@PathVariable Long id, @RequestBody ServiceRequest request) {
        Optional<Service> optionalService = serviceRepository.findById(id);
        if (optionalService.isPresent()) {
            Service service = optionalService.get();
            service.setNom(request.getNom());
            service.setDescription(request.getDescription());
            service.setTelephone(request.getTelephone());
            if (request.getEtage() != null) {
                service.setEtage(Integer.parseInt(request.getEtage()));
            }
            
            if (request.getChefServiceId() != null) {
                service.setChefServiceId(request.getChefServiceId());
            }
            
            Service updatedService = serviceRepository.save(service);
            return ResponseEntity.ok(updatedService);
        }
        return ResponseEntity.notFound().build();
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteService(@PathVariable Long id) {
        if (serviceRepository.existsById(id)) {
            serviceRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
    
    // Classe interne pour la requête
    public static class ServiceRequest {
        private String nom;
        private String description;
        private Long chefServiceId;
        private String telephone;
        private String etage;
        
        // Getters et setters
        public String getNom() { return nom; }
        public void setNom(String nom) { this.nom = nom; }
        
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        
        public Long getChefServiceId() { return chefServiceId; }
        public void setChefServiceId(Long chefServiceId) { this.chefServiceId = chefServiceId; }
        
        public String getTelephone() { return telephone; }
        public void setTelephone(String telephone) { this.telephone = telephone; }
        
        public String getEtage() { return etage; }
        public void setEtage(String etage) { this.etage = etage; }
    }
}
