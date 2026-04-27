package com.hospital.assistant.controller;

import com.hospital.assistant.entity.RendezVous;
import com.hospital.assistant.entity.Patient;
import com.hospital.assistant.entity.Medecin;
import com.hospital.assistant.repository.RendezVousRepository;
import com.hospital.assistant.repository.PatientRepository;
import com.hospital.assistant.repository.MedecinRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/rendez-vous")
@CrossOrigin(origins = "http://localhost:3000")
public class RendezVousController {
    
    @Autowired
    private RendezVousRepository rendezVousRepository;
    
    @Autowired
    private PatientRepository patientRepository;
    
    @Autowired
    private MedecinRepository medecinRepository;
    
    @GetMapping
    public ResponseEntity<List<RendezVous>> getAllRendezVous() {
        return ResponseEntity.ok(rendezVousRepository.findAll());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<RendezVous> getRendezVousById(@PathVariable Long id) {
        Optional<RendezVous> rendezVous = rendezVousRepository.findById(id);
        return rendezVous.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<RendezVous> createRendezVous(@RequestBody RendezVousRequest request) {
        RendezVous rendezVous = new RendezVous();
        rendezVous.setDateRdv(LocalDateTime.parse(request.getDateRdv()));
        rendezVous.setDureePrevue(Integer.parseInt(request.getDureePrevue()));
        rendezVous.setObjet(request.getObjet());
        rendezVous.setUrgence(request.isUrgence());
        rendezVous.setStatut(RendezVous.StatutRendezVous.valueOf(request.getStatut()));
        rendezVous.setObservations(request.getObservations());
        
        if (request.getPatientId() != null) {
            Optional<Patient> patient = patientRepository.findById(request.getPatientId());
            patient.ifPresent(rendezVous::setPatient);
        }
        
        if (request.getMedecinId() != null) {
            Optional<Medecin> medecin = medecinRepository.findById(request.getMedecinId());
            medecin.ifPresent(rendezVous::setMedecin);
        }
        
        RendezVous savedRendezVous = rendezVousRepository.save(rendezVous);
        return ResponseEntity.ok(savedRendezVous);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<RendezVous> updateRendezVous(@PathVariable Long id, @RequestBody RendezVousRequest request) {
        Optional<RendezVous> optionalRendezVous = rendezVousRepository.findById(id);
        if (optionalRendezVous.isPresent()) {
            RendezVous rendezVous = optionalRendezVous.get();
            rendezVous.setDateRdv(LocalDateTime.parse(request.getDateRdv()));
            rendezVous.setDureePrevue(Integer.parseInt(request.getDureePrevue()));
            rendezVous.setObjet(request.getObjet());
            rendezVous.setUrgence(request.isUrgence());
            rendezVous.setStatut(RendezVous.StatutRendezVous.valueOf(request.getStatut()));
            rendezVous.setObservations(request.getObservations());
            
            if (request.getPatientId() != null) {
                Optional<Patient> patient = patientRepository.findById(request.getPatientId());
                patient.ifPresent(rendezVous::setPatient);
            }
            
            if (request.getMedecinId() != null) {
                Optional<Medecin> medecin = medecinRepository.findById(request.getMedecinId());
                medecin.ifPresent(rendezVous::setMedecin);
            }
            
            RendezVous updatedRendezVous = rendezVousRepository.save(rendezVous);
            return ResponseEntity.ok(updatedRendezVous);
        }
        return ResponseEntity.notFound().build();
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRendezVous(@PathVariable Long id) {
        if (rendezVousRepository.existsById(id)) {
            rendezVousRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
    
    // Classe interne pour la requête
    public static class RendezVousRequest {
        private Long patientId;
        private Long medecinId;
        private String dateRdv;
        private String dureePrevue;
        private String objet;
        private boolean urgence;
        private String statut;
        private String observations;
        
        // Getters et setters
        public Long getPatientId() { return patientId; }
        public void setPatientId(Long patientId) { this.patientId = patientId; }
        
        public Long getMedecinId() { return medecinId; }
        public void setMedecinId(Long medecinId) { this.medecinId = medecinId; }
        
        public String getDateRdv() { return dateRdv; }
        public void setDateRdv(String dateRdv) { this.dateRdv = dateRdv; }
        
        public String getDureePrevue() { return dureePrevue; }
        public void setDureePrevue(String dureePrevue) { this.dureePrevue = dureePrevue; }
        
        public String getObjet() { return objet; }
        public void setObjet(String objet) { this.objet = objet; }
        
        public boolean isUrgence() { return urgence; }
        public void setUrgence(boolean urgence) { this.urgence = urgence; }
        
        public String getStatut() { return statut; }
        public void setStatut(String statut) { this.statut = statut; }
        
        public String getObservations() { return observations; }
        public void setObservations(String observations) { this.observations = observations; }
    }
}
