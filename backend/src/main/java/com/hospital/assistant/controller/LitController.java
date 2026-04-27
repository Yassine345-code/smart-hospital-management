package com.hospital.assistant.controller;

import com.hospital.assistant.entity.Lit;
import com.hospital.assistant.entity.Chambre;
import com.hospital.assistant.repository.LitRepository;
import com.hospital.assistant.repository.ChambreRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/lits")
@CrossOrigin(origins = "http://localhost:3000")
public class LitController {
    
    @Autowired
    private LitRepository litRepository;
    
    @Autowired
    private ChambreRepository chambreRepository;
    
    @GetMapping
    public ResponseEntity<List<Lit>> getAllLits() {
        return ResponseEntity.ok(litRepository.findAll());
    }
    
    @GetMapping("/disponibles")
    public ResponseEntity<List<Lit>> getAvailableLits() {
        return ResponseEntity.ok(litRepository.findByStatut(Lit.StatutLit.disponible)); // Correction: utiliser l'enum
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Lit> getLitById(@PathVariable Long id) {
        Optional<Lit> lit = litRepository.findById(id);
        return lit.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<Lit> createLit(@RequestBody LitRequest request) {
        Lit lit = new Lit();
        lit.setNumero(request.getNumero());
        lit.setStatut(Lit.StatutLit.valueOf(request.getStatut())); // Conversion enum
        lit.setTypeLit(Lit.TypeLit.valueOf(request.getTypeLit())); // Conversion enum
        
        if (request.getChambreId() != null) {
            Optional<Chambre> chambre = chambreRepository.findById(request.getChambreId());
            chambre.ifPresent(lit::setChambre);
        }
        
        Lit savedLit = litRepository.save(lit);
        return ResponseEntity.ok(savedLit);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Lit> updateLit(@PathVariable Long id, @RequestBody LitRequest request) {
        Optional<Lit> optionalLit = litRepository.findById(id);
        if (optionalLit.isPresent()) {
            Lit lit = optionalLit.get();
            lit.setNumero(request.getNumero());
            lit.setStatut(Lit.StatutLit.valueOf(request.getStatut()));
            lit.setTypeLit(Lit.TypeLit.valueOf(request.getTypeLit()));
            
            if (request.getChambreId() != null) {
                Optional<Chambre> chambre = chambreRepository.findById(request.getChambreId());
                chambre.ifPresent(lit::setChambre);
            }
            
            Lit updatedLit = litRepository.save(lit);
            return ResponseEntity.ok(updatedLit);
        }
        return ResponseEntity.notFound().build();
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteLit(@PathVariable Long id) {
        if (litRepository.existsById(id)) {
            litRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
    
    // Classe interne pour la requête
    public static class LitRequest {
        private String numero;
        private Long chambreId;
        private String statut;
        private String typeLit;
        
        // Getters et setters
        public String getNumero() { return numero; }
        public void setNumero(String numero) { this.numero = numero; }
        
        public Long getChambreId() { return chambreId; }
        public void setChambreId(Long chambreId) { this.chambreId = chambreId; }
        
        public String getStatut() { return statut; }
        public void setStatut(String statut) { this.statut = statut; }
        
        public String getTypeLit() { return typeLit; }
        public void setTypeLit(String typeLit) { this.typeLit = typeLit; }
    }
}
