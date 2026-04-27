package com.hospital.assistant.controller;

import com.hospital.assistant.entity.Hospitalisation;
import com.hospital.assistant.entity.Patient;
import com.hospital.assistant.entity.Medecin;
import com.hospital.assistant.entity.Lit;
import com.hospital.assistant.repository.HospitalisationRepository;
import com.hospital.assistant.repository.PatientRepository;
import com.hospital.assistant.repository.MedecinRepository;
import com.hospital.assistant.repository.LitRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/hospitalisations")
@CrossOrigin(origins = "http://localhost:3000")
public class HospitalisationController {
    
    @Autowired
    private HospitalisationRepository hospitalisationRepository;
    
    @Autowired
    private PatientRepository patientRepository;
    
    @Autowired
    private MedecinRepository medecinRepository;
    
    @Autowired
    private LitRepository litRepository;
    
    @GetMapping
    public ResponseEntity<List<Hospitalisation>> getAllHospitalisations() {
        return ResponseEntity.ok(hospitalisationRepository.findAll());
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Hospitalisation> getHospitalisationById(@PathVariable Long id) {
        Optional<Hospitalisation> hospitalisation = hospitalisationRepository.findById(id);
        return hospitalisation.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    public ResponseEntity<Hospitalisation> createHospitalisation(@RequestBody HospitalisationRequest request) {
        Hospitalisation hospitalisation = new Hospitalisation();
        hospitalisation.setDateAdmission(LocalDateTime.parse(request.getDateAdmission()));
        if (request.getDateSortiePrevue() != null && !request.getDateSortiePrevue().isEmpty()) {
            hospitalisation.setDateSortiePrevue(LocalDate.parse(request.getDateSortiePrevue()));
        }
        if (request.getDateSortieReelle() != null && !request.getDateSortieReelle().isEmpty()) {
            hospitalisation.setDateSortieReelle(LocalDateTime.parse(request.getDateSortieReelle()));
        }
        hospitalisation.setMotifAdmission(request.getMotifAdmission());
        hospitalisation.setDiagnostic(request.getDiagnostic());
        hospitalisation.setTraitement(request.getTraitement());
        hospitalisation.setStatut(Hospitalisation.StatutHospitalisation.valueOf(request.getStatut())); // Conversion enum
        hospitalisation.setUrgence(request.isUrgence());
        hospitalisation.setObservations(request.getObservations());
        
        if (request.getPatientId() != null) {
            Optional<Patient> patient = patientRepository.findById(request.getPatientId());
            patient.ifPresent(hospitalisation::setPatient);
        }
        
        if (request.getMedecinId() != null) {
            Optional<Medecin> medecin = medecinRepository.findById(request.getMedecinId());
            medecin.ifPresent(hospitalisation::setMedecin);
        }
        
        if (request.getLitId() != null) {
            Optional<Lit> lit = litRepository.findById(request.getLitId());
            lit.ifPresent(hospitalisation::setLit);
        }
        
        Hospitalisation savedHospitalisation = hospitalisationRepository.save(hospitalisation);
        return ResponseEntity.ok(savedHospitalisation);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Hospitalisation> updateHospitalisation(@PathVariable Long id, @RequestBody HospitalisationRequest request) {
        Optional<Hospitalisation> optionalHospitalisation = hospitalisationRepository.findById(id);
        if (optionalHospitalisation.isPresent()) {
            Hospitalisation hospitalisation = optionalHospitalisation.get();
            hospitalisation.setDateAdmission(LocalDateTime.parse(request.getDateAdmission()));
            if (request.getDateSortiePrevue() != null && !request.getDateSortiePrevue().isEmpty()) {
                hospitalisation.setDateSortiePrevue(LocalDate.parse(request.getDateSortiePrevue()));
            }
            if (request.getDateSortieReelle() != null && !request.getDateSortieReelle().isEmpty()) {
                hospitalisation.setDateSortieReelle(LocalDateTime.parse(request.getDateSortieReelle()));
            }
            hospitalisation.setMotifAdmission(request.getMotifAdmission());
            hospitalisation.setDiagnostic(request.getDiagnostic());
            hospitalisation.setTraitement(request.getTraitement());
            hospitalisation.setStatut(Hospitalisation.StatutHospitalisation.valueOf(request.getStatut()));
            hospitalisation.setUrgence(request.isUrgence());
            hospitalisation.setObservations(request.getObservations());
            
            if (request.getPatientId() != null) {
                Optional<Patient> patient = patientRepository.findById(request.getPatientId());
                patient.ifPresent(hospitalisation::setPatient);
            }
            
            if (request.getMedecinId() != null) {
                Optional<Medecin> medecin = medecinRepository.findById(request.getMedecinId());
                medecin.ifPresent(hospitalisation::setMedecin);
            }
            
            if (request.getLitId() != null) {
                Optional<Lit> lit = litRepository.findById(request.getLitId());
                lit.ifPresent(hospitalisation::setLit);
            }
            
            Hospitalisation updatedHospitalisation = hospitalisationRepository.save(hospitalisation);
            return ResponseEntity.ok(updatedHospitalisation);
        }
        return ResponseEntity.notFound().build();
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteHospitalisation(@PathVariable Long id) {
        if (hospitalisationRepository.existsById(id)) {
            hospitalisationRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
    
    // Classe interne pour la requête
    public static class HospitalisationRequest {
        private Long patientId;
        private Long medecinId;
        private Long litId;
        private String dateAdmission;
        private String dateSortiePrevue;
        private String dateSortieReelle;
        private String motifAdmission;
        private String diagnostic;
        private String traitement;
        private String statut;
        private boolean urgence;
        private String observations;
        
        // Getters et setters
        public Long getPatientId() { return patientId; }
        public void setPatientId(Long patientId) { this.patientId = patientId; }
        
        public Long getMedecinId() { return medecinId; }
        public void setMedecinId(Long medecinId) { this.medecinId = medecinId; }
        
        public Long getLitId() { return litId; }
        public void setLitId(Long litId) { this.litId = litId; }
        
        public String getDateAdmission() { return dateAdmission; }
        public void setDateAdmission(String dateAdmission) { this.dateAdmission = dateAdmission; }
        
        public String getDateSortiePrevue() { return dateSortiePrevue; }
        public void setDateSortiePrevue(String dateSortiePrevue) { this.dateSortiePrevue = dateSortiePrevue; }
        
        public String getDateSortieReelle() { return dateSortieReelle; }
        public void setDateSortieReelle(String dateSortieReelle) { this.dateSortieReelle = dateSortieReelle; }
        
        public String getMotifAdmission() { return motifAdmission; }
        public void setMotifAdmission(String motifAdmission) { this.motifAdmission = motifAdmission; }
        
        public String getDiagnostic() { return diagnostic; }
        public void setDiagnostic(String diagnostic) { this.diagnostic = diagnostic; }
        
        public String getTraitement() { return traitement; }
        public void setTraitement(String traitement) { this.traitement = traitement; }
        
        public String getStatut() { return statut; }
        public void setStatut(String statut) { this.statut = statut; }
        
        public boolean isUrgence() { return urgence; }
        public void setUrgence(boolean urgence) { this.urgence = urgence; }
        
        public String getObservations() { return observations; }
        public void setObservations(String observations) { this.observations = observations; }
    }
}
