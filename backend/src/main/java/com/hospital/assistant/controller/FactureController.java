package com.hospital.assistant.controller;

import com.hospital.assistant.entity.Facture;
import com.hospital.assistant.entity.LigneFacture;
import com.hospital.assistant.entity.Patient;
import com.hospital.assistant.entity.Hospitalisation;
import com.hospital.assistant.repository.FactureRepository;
import com.hospital.assistant.repository.LigneFactureRepository;
import com.hospital.assistant.repository.PaiementRepository;
import com.hospital.assistant.repository.PatientRepository;
import com.hospital.assistant.repository.HospitalisationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.ArrayList;

@RestController
@RequestMapping("/api/factures")
@CrossOrigin(origins = "http://localhost:3000")
public class FactureController {
    
    @Autowired
    private FactureRepository factureRepository;
    
    @Autowired
    private PaiementRepository paiementRepository;
    
    @Autowired
    private LigneFactureRepository ligneFactureRepository;
    
    @Autowired
    private PatientRepository patientRepository;
    
    @Autowired
    private HospitalisationRepository hospitalisationRepository;
    
    @GetMapping
    public ResponseEntity<List<Facture>> getAllFactures() {
        List<Facture> factures = factureRepository.findAll();
        System.out.println("=== DEBUG FACTURES ===");
        System.out.println("Nombre de factures trouvées: " + factures.size());
        for (Facture f : factures) {
            System.out.println("Facture " + f.getId() + ": " + f.getNumeroFacture() + " - Statut: " + f.getStatut() + " - Montant: " + f.getMontantTTC());
        }
        System.out.println("======================");
        return ResponseEntity.ok(factures);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Facture> getFactureById(@PathVariable Long id) {
        Optional<Facture> facture = factureRepository.findById(id);
        return facture.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    @Transactional
    public ResponseEntity<Facture> createFacture(@RequestBody FactureRequest request) {
        try {
            // Créer la facture
            Facture facture = new Facture();
            facture.setNumeroFacture(request.getNumeroFacture());
            facture.setDateFacture(LocalDate.parse(request.getDateFacture()));
            
            if (request.getDateEcheance() != null && !request.getDateEcheance().isEmpty()) {
                facture.setDateEcheance(LocalDate.parse(request.getDateEcheance()));
            }
            
            facture.setMontantHT(new BigDecimal(request.getMontantHT()));
            facture.setTauxTVA(new BigDecimal(request.getTauxTVA()));
            facture.setMontantTVA(new BigDecimal(request.getMontantTVA()));
            facture.setMontantTTC(new BigDecimal(request.getMontantTTC()));
            facture.setStatut(Facture.StatutFacture.valueOf(request.getStatut()));
            facture.setTypeFacture(Facture.TypeFacture.valueOf(request.getTypeFacture()));
            facture.setObservations(request.getObservations());
            facture.setDateCreation(LocalDateTime.now());
            
            // Lier le patient
            if (request.getPatientId() != null) {
                Optional<Patient> patient = patientRepository.findById(request.getPatientId());
                patient.ifPresent(facture::setPatient);
            }
            
            // Lier l'hospitalisation si spécifiée
            if (request.getHospitalisationId() != null) {
                Optional<Hospitalisation> hospitalisation = hospitalisationRepository.findById(request.getHospitalisationId());
                hospitalisation.ifPresent(facture::setHospitalisation);
            }
            
            // Sauvegarder la facture
            Facture savedFacture = factureRepository.save(facture);
            
            // Créer les lignes de facture
            if (request.getLignes() != null && !request.getLignes().isEmpty()) {
                List<LigneFacture> lignes = new ArrayList<>();
                for (LigneFactureRequest ligneRequest : request.getLignes()) {
                    LigneFacture ligne = new LigneFacture();
                    ligne.setFacture(savedFacture);
                    ligne.setDescription(ligneRequest.getDescription());
                    ligne.setQuantite(ligneRequest.getQuantite());
                    ligne.setPrixUnitaire(new BigDecimal(ligneRequest.getPrixUnitaire()));
                    ligne.setMontantTotal(new BigDecimal(ligneRequest.getMontantTotal()));
                    ligne.setTypePrestation(LigneFacture.TypePrestation.valueOf(ligneRequest.getTypePrestation()));
                    lignes.add(ligne);
                }
                ligneFactureRepository.saveAll(lignes);
            }
            
            return ResponseEntity.ok(savedFacture);
            
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
    
    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<Facture> updateFacture(@PathVariable Long id, @RequestBody FactureRequest request) {
        try {
            Optional<Facture> optionalFacture = factureRepository.findById(id);
            if (optionalFacture.isPresent()) {
                Facture facture = optionalFacture.get();
                
                // Mettre à jour les informations générales
                facture.setNumeroFacture(request.getNumeroFacture());
                facture.setDateFacture(LocalDate.parse(request.getDateFacture()));
                
                if (request.getDateEcheance() != null && !request.getDateEcheance().isEmpty()) {
                    facture.setDateEcheance(LocalDate.parse(request.getDateEcheance()));
                }
                
                facture.setMontantHT(new BigDecimal(request.getMontantHT()));
                facture.setTauxTVA(new BigDecimal(request.getTauxTVA()));
                facture.setMontantTVA(new BigDecimal(request.getMontantTVA()));
                facture.setMontantTTC(new BigDecimal(request.getMontantTTC()));
                facture.setStatut(Facture.StatutFacture.valueOf(request.getStatut()));
                facture.setTypeFacture(Facture.TypeFacture.valueOf(request.getTypeFacture()));
                facture.setObservations(request.getObservations());
                
                // Mettre à jour les relations
                if (request.getPatientId() != null) {
                    Optional<Patient> patient = patientRepository.findById(request.getPatientId());
                    patient.ifPresent(facture::setPatient);
                }
                
                if (request.getHospitalisationId() != null) {
                    Optional<Hospitalisation> hospitalisation = hospitalisationRepository.findById(request.getHospitalisationId());
                    hospitalisation.ifPresent(facture::setHospitalisation);
                }
                
                // Supprimer les anciennes lignes
                ligneFactureRepository.deleteByFactureId(id);
                
                // Créer les nouvelles lignes
                if (request.getLignes() != null && !request.getLignes().isEmpty()) {
                    List<LigneFacture> lignes = new ArrayList<>();
                    for (LigneFactureRequest ligneRequest : request.getLignes()) {
                        LigneFacture ligne = new LigneFacture();
                        ligne.setFacture(facture);
                        ligne.setDescription(ligneRequest.getDescription());
                        ligne.setQuantite(ligneRequest.getQuantite());
                        ligne.setPrixUnitaire(new BigDecimal(ligneRequest.getPrixUnitaire()));
                        ligne.setMontantTotal(new BigDecimal(ligneRequest.getMontantTotal()));
                        ligne.setTypePrestation(LigneFacture.TypePrestation.valueOf(ligneRequest.getTypePrestation()));
                        lignes.add(ligne);
                    }
                    ligneFactureRepository.saveAll(lignes);
                }
                
                Facture updatedFacture = factureRepository.save(facture);
                return ResponseEntity.ok(updatedFacture);
            }
            return ResponseEntity.notFound().build();
            
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }
    
    @DeleteMapping("/{id}") 
    @Transactional
    public ResponseEntity<Void> deleteFacture(@PathVariable Long id) {
        try {
            if (factureRepository.existsById(id)) {
                // Supprimer d'abord les paiements associés
                paiementRepository.deleteByFactureId(id);

                // Supprimer ensuite les lignes de facture
                ligneFactureRepository.deleteByFactureId(id);

                // Puis supprimer la facture
                factureRepository.deleteById(id);

                return ResponseEntity.ok().build();
            }
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().build();
        }
    }

    
    @PutMapping("/{id}/archive")
    public ResponseEntity<Facture> archiveFacture(@PathVariable Long id) {
        Optional<Facture> optionalFacture = factureRepository.findById(id);
        if (optionalFacture.isPresent()) {
            Facture facture = optionalFacture.get();
            facture.setStatut(Facture.StatutFacture.annulée);
            Facture archivedFacture = factureRepository.save(facture);
            return ResponseEntity.ok(archivedFacture);
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/{id}/lignes")
    public ResponseEntity<List<LigneFacture>> getLignesFacture(@PathVariable Long id) {
        List<LigneFacture> lignes = ligneFactureRepository.findByFactureId(id);
        return ResponseEntity.ok(lignes);
    }
    
    // Classes internes pour les requêtes
    public static class FactureRequest {
        private String numeroFacture;
        private Long patientId;
        private Long hospitalisationId;
        private String dateFacture;
        private String dateEcheance;
        private String montantHT;
        private String tauxTVA;
        private String montantTVA;
        private String montantTTC;
        private String statut;
        private String typeFacture;
        private String observations;
        private List<LigneFactureRequest> lignes;
        
        // Getters et setters
        public String getNumeroFacture() { return numeroFacture; }
        public void setNumeroFacture(String numeroFacture) { this.numeroFacture = numeroFacture; }
        
        public Long getPatientId() { return patientId; }
        public void setPatientId(Long patientId) { this.patientId = patientId; }
        
        public Long getHospitalisationId() { return hospitalisationId; }
        public void setHospitalisationId(Long hospitalisationId) { this.hospitalisationId = hospitalisationId; }
        
        public String getDateFacture() { return dateFacture; }
        public void setDateFacture(String dateFacture) { this.dateFacture = dateFacture; }
        
        public String getDateEcheance() { return dateEcheance; }
        public void setDateEcheance(String dateEcheance) { this.dateEcheance = dateEcheance; }
        
        public String getMontantHT() { return montantHT; }
        public void setMontantHT(String montantHT) { this.montantHT = montantHT; }
        
        public String getTauxTVA() { return tauxTVA; }
        public void setTauxTVA(String tauxTVA) { this.tauxTVA = tauxTVA; }
        
        public String getMontantTVA() { return montantTVA; }
        public void setMontantTVA(String montantTVA) { this.montantTVA = montantTVA; }
        
        public String getMontantTTC() { return montantTTC; }
        public void setMontantTTC(String montantTTC) { this.montantTTC = montantTTC; }
        
        public String getStatut() { return statut; }
        public void setStatut(String statut) { this.statut = statut; }
        
        public String getTypeFacture() { return typeFacture; }
        public void setTypeFacture(String typeFacture) { this.typeFacture = typeFacture; }
        
        public String getObservations() { return observations; }
        public void setObservations(String observations) { this.observations = observations; }
        
        public List<LigneFactureRequest> getLignes() { return lignes; }
        public void setLignes(List<LigneFactureRequest> lignes) { this.lignes = lignes; }
    }
    
    public static class LigneFactureRequest {
        private String description;
        private Integer quantite;
        private String prixUnitaire;
        private String montantTotal;
        private String typePrestation;
        
        // Getters et setters
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        
        public Integer getQuantite() { return quantite; }
        public void setQuantite(Integer quantite) { this.quantite = quantite; }
        
        public String getPrixUnitaire() { return prixUnitaire; }
        public void setPrixUnitaire(String prixUnitaire) { this.prixUnitaire = prixUnitaire; }
        
        public String getMontantTotal() { return montantTotal; }
        public void setMontantTotal(String montantTotal) { this.montantTotal = montantTotal; }
        
        public String getTypePrestation() { return typePrestation; }
        public void setTypePrestation(String typePrestation) { this.typePrestation = typePrestation; }
    }
}
