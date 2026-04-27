package com.hospital.assistant.controller;

import com.hospital.assistant.entity.Medicament;
import com.hospital.assistant.repository.MedicamentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/medicaments")
@CrossOrigin(origins = "http://localhost:3000")
public class MedicamentController {
    
    @Autowired
    private MedicamentRepository medicamentRepository;
    
    @GetMapping
    public ResponseEntity<List<Medicament>> getAllMedicaments() {
        return ResponseEntity.ok(medicamentRepository.findAll());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Medicament> getMedicamentById(@PathVariable Long id) {
        Optional<Medicament> medicament = medicamentRepository.findById(id);
        return medicament.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<Medicament> createMedicament(@RequestBody MedicamentRequest request) {
        Medicament medicament = new Medicament();
        medicament.setNom(request.getNom());
        medicament.setStock(Integer.parseInt(request.getStock()));
        if (request.getPrixUnitaire() != null && !request.getPrixUnitaire().isEmpty()) {
            medicament.setPrixUnitaire(new BigDecimal(request.getPrixUnitaire()));
        }
        if (request.getSeuilAlerte() != null && !request.getSeuilAlerte().isEmpty()) {
            medicament.setSeuilAlerte(Integer.parseInt(request.getSeuilAlerte()));
        }
        if (request.getDateExpiration() != null && !request.getDateExpiration().isEmpty()) {
            medicament.setDateExpiration(LocalDate.parse(request.getDateExpiration()));
        }
        medicament.setFournisseur(request.getFournisseur());
        
        Medicament savedMedicament = medicamentRepository.save(medicament);
        return ResponseEntity.ok(savedMedicament);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Medicament> updateMedicament(@PathVariable Long id, @RequestBody MedicamentRequest request) {
        Optional<Medicament> optionalMedicament = medicamentRepository.findById(id);
        if (optionalMedicament.isPresent()) {
            Medicament medicament = optionalMedicament.get();
            medicament.setNom(request.getNom());
            medicament.setStock(Integer.parseInt(request.getStock()));
            if (request.getPrixUnitaire() != null && !request.getPrixUnitaire().isEmpty()) {
                medicament.setPrixUnitaire(new BigDecimal(request.getPrixUnitaire()));
            }
            if (request.getSeuilAlerte() != null && !request.getSeuilAlerte().isEmpty()) {
                medicament.setSeuilAlerte(Integer.parseInt(request.getSeuilAlerte()));
            }
            if (request.getDateExpiration() != null && !request.getDateExpiration().isEmpty()) {
                medicament.setDateExpiration(LocalDate.parse(request.getDateExpiration()));
            }
            medicament.setFournisseur(request.getFournisseur());
            
            Medicament updatedMedicament = medicamentRepository.save(medicament);
            return ResponseEntity.ok(updatedMedicament);
        }
        return ResponseEntity.notFound().build();
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMedicament(@PathVariable Long id) {
        if (medicamentRepository.existsById(id)) {
            medicamentRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
    
    // Classe interne pour la requête
    public static class MedicamentRequest {
        private String nom;
        private String stock;
        private String prixUnitaire;
        private String seuilAlerte;
        private String dateExpiration;
        private String fournisseur;
        
        // Getters et setters
        public String getNom() { return nom; }
        public void setNom(String nom) { this.nom = nom; }
        
        public String getStock() { return stock; }
        public void setStock(String stock) { this.stock = stock; }
        
        public String getPrixUnitaire() { return prixUnitaire; }
        public void setPrixUnitaire(String prixUnitaire) { this.prixUnitaire = prixUnitaire; }
        
        public String getSeuilAlerte() { return seuilAlerte; }
        public void setSeuilAlerte(String seuilAlerte) { this.seuilAlerte = seuilAlerte; }
        
        public String getDateExpiration() { return dateExpiration; }
        public void setDateExpiration(String dateExpiration) { this.dateExpiration = dateExpiration; }
        
        public String getFournisseur() { return fournisseur; }
        public void setFournisseur(String fournisseur) { this.fournisseur = fournisseur; }
    }
}
