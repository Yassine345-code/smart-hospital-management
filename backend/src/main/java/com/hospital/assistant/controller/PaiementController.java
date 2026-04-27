package com.hospital.assistant.controller;

import com.hospital.assistant.entity.Paiement;
import com.hospital.assistant.entity.Facture;
import com.hospital.assistant.repository.PaiementRepository;
import com.hospital.assistant.service.DataService;
import com.hospital.assistant.repository.FactureRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/paiements")
@CrossOrigin(origins = "http://localhost:3000")
public class PaiementController {
    
    @Autowired
    private PaiementRepository paiementRepository;
    
    @Autowired
    private FactureRepository factureRepository;

    @Autowired
    private DataService dataService;
    
    @GetMapping
    public ResponseEntity<List<Paiement>> getAllPaiements() {
        return ResponseEntity.ok(paiementRepository.findAll());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Paiement> getPaiementById(@PathVariable Long id) {
        Optional<Paiement> paiement = paiementRepository.findById(id);
        return paiement.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<Paiement> createPaiement(@RequestBody PaiementRequest request) {
        Paiement paiement = new Paiement();
        paiement.setMontant(new BigDecimal(request.getMontantPaye()));
        paiement.setDatePaiement(LocalDateTime.parse(request.getDatePaiement() + "T00:00:00"));
        paiement.setModePaiement(Paiement.ModePaiement.valueOf(request.getModePaiement()));
        paiement.setReferencePaiement(request.getReferencePaiement());
        paiement.setStatut(Paiement.StatutPaiement.valueOf(request.getStatut()));
        paiement.setObservations(request.getObservations());

        if (request.getFactureId() != null) {
            Optional<Facture> factureOpt = factureRepository.findById(request.getFactureId());
            if (factureOpt.isPresent()) {
                Facture facture = factureOpt.get();
                paiement.setFacture(facture);

                Paiement savedPaiement = paiementRepository.save(paiement);

                // 🔄 Mise à jour du statut facture
                dataService.updateFactureStatut(facture.getId());

                return ResponseEntity.ok(savedPaiement);
            }
        }

        return ResponseEntity.badRequest().build();
    }

    
    @PutMapping("/{id}")
    public ResponseEntity<Paiement> updatePaiement(@PathVariable Long id, @RequestBody PaiementRequest request) {
        return paiementRepository.findById(id).map(paiement -> {
            paiement.setMontant(new BigDecimal(request.getMontantPaye()));
            paiement.setModePaiement(Paiement.ModePaiement.valueOf(request.getModePaiement()));
            paiement.setStatut(Paiement.StatutPaiement.valueOf(request.getStatut()));
            paiement.setObservations(request.getObservations());
            paiement.setDatePaiement(LocalDateTime.parse(request.getDatePaiement() + "T00:00:00"));

            Paiement updated = paiementRepository.save(paiement);

            // 🔄 Mise à jour du statut facture
            dataService.updateFactureStatut(paiement.getFacture().getId());

            return ResponseEntity.ok(updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePaiement(@PathVariable Long id) {
        return paiementRepository.findById(id).map(paiement -> {
            Long factureId = paiement.getFacture().getId();
            paiementRepository.delete(paiement);

            // 🔄 Recalcul du statut facture après suppression
            dataService.updateFactureStatut(factureId);

            return ResponseEntity.noContent().<Void>build();
        }).orElse(ResponseEntity.notFound().build());
    }

    
    // Classe interne pour la requête
    public static class PaiementRequest {
        private Long factureId;
        private String montantPaye;
        private String datePaiement;
        private String modePaiement;
        private String referencePaiement;
        private String statut;
        private String observations;
        
        // Getters et setters
        public Long getFactureId() { return factureId; }
        public void setFactureId(Long factureId) { this.factureId = factureId; }
        
        public String getMontantPaye() { return montantPaye; }
        public void setMontantPaye(String montantPaye) { this.montantPaye = montantPaye; }
        
        public String getDatePaiement() { return datePaiement; }
        public void setDatePaiement(String datePaiement) { this.datePaiement = datePaiement; }
        
        public String getModePaiement() { return modePaiement; }
        public void setModePaiement(String modePaiement) { this.modePaiement = modePaiement; }
        
        public String getReferencePaiement() { return referencePaiement; }
        public void setReferencePaiement(String referencePaiement) { this.referencePaiement = referencePaiement; }
        
        public String getStatut() { return statut; }
        public void setStatut(String statut) { this.statut = statut; }
        
        public String getObservations() { return observations; }
        public void setObservations(String observations) { this.observations = observations; }
    }
}
