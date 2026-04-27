package com.hospital.assistant.controller;

import com.hospital.assistant.dto.BlocStatistiques;
import com.hospital.assistant.entity.*;
import com.hospital.assistant.service.DataService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/data")
@CrossOrigin(origins = "http://localhost:3000")
public class DataController {
    
    @Autowired
    private DataService dataService;
    
    @GetMapping("/patients")
    public ResponseEntity<List<Patient>> getAllPatients() {
        return ResponseEntity.ok(dataService.getAllPatients());
    }
    
    @GetMapping("/rendez-vous")
    public ResponseEntity<List<RendezVous>> getAllRendezVous() {
        return ResponseEntity.ok(dataService.getAllRendezVous());
    }
    
    @GetMapping("/medicaments")
    public ResponseEntity<List<Medicament>> getAllMedicaments() {
        return ResponseEntity.ok(dataService.getAllMedicaments());
    }
    
    @GetMapping("/blocs")
    public ResponseEntity<List<BlocStatistiques>> getBlocStatistiques() {
        return ResponseEntity.ok(dataService.getBlocStatistiques());
    }
    
    @GetMapping("/historique/{userId}")
    public ResponseEntity<List<HistoriqueCommandes>> getHistorique(@PathVariable Long userId) {
        return ResponseEntity.ok(dataService.getHistoriqueByUser(userId));
    }
    
    @GetMapping("/hospitalisations")
    public ResponseEntity<List<Hospitalisation>> getAllHospitalisations() {
        return ResponseEntity.ok(dataService.getAllHospitalisations());
    }
    
    @GetMapping("/factures")
    public ResponseEntity<List<Facture>> getAllFactures() {
        return ResponseEntity.ok(dataService.getAllFactures());
    }
    
    @GetMapping("/factures/impayees")
    public ResponseEntity<List<Facture>> getUnpaidFactures() {
        return ResponseEntity.ok(dataService.getUnpaidFactures());
    }
}
