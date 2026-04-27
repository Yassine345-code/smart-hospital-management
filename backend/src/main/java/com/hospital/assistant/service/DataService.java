package com.hospital.assistant.service;

import com.hospital.assistant.dto.BlocStatistiques;
import com.hospital.assistant.entity.*;
import com.hospital.assistant.repository.*;

import jakarta.transaction.Transactional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import java.util.List;
import java.math.BigDecimal;
import java.util.ArrayList;

@Service
public class DataService {
    
    @Autowired
    private PatientRepository patientRepository;
    
    @Autowired
    private RendezVousRepository rendezVousRepository;
    
    @Autowired
    private MedicamentRepository medicamentRepository;
    
    @Autowired
    private LitRepository litRepository;
    
    @Autowired
    private HistoriqueCommandesRepository historiqueRepository;
    
    @Autowired
    private HospitalisationRepository hospitalisationRepository;
    
    @Autowired
    private FactureRepository factureRepository;

    @Autowired
    private PaiementRepository paiementRepository;
    
    public List<Patient> getAllPatients() {
        return patientRepository.findAll();
    }
    
    public List<RendezVous> getAllRendezVous() {
        return rendezVousRepository.findAll();
    }
    
    public List<Medicament> getAllMedicaments() {
        return medicamentRepository.findAll();
    }
    
    public List<BlocStatistiques> getBlocStatistiques() {
        List<BlocStatistiques> stats = new ArrayList<>();
        
        // Services hospitaliers
        String[] services = {"Cardiologie", "Médecine Générale", "Urgences", "Pédiatrie"};
        
        for (String service : services) {
            Long disponibles = litRepository.countAvailableByService(service);
            Long total = litRepository.countTotalByService(service);
            stats.add(new BlocStatistiques(service, disponibles != null ? disponibles : 0L, total != null ? total : 0L));
        }
        
        return stats;
    }
    
    public List<HistoriqueCommandes> getHistoriqueByUser(Long userId) {
        return historiqueRepository.findByUtilisateurIdOrderByTimestampDesc(userId);
    }
    
    public List<Hospitalisation> getAllHospitalisations() {
        return hospitalisationRepository.findAllActive();
    }
    
    public List<Facture> getAllFactures() {
        List<Facture> toutes = factureRepository.findAll();
        System.out.println("Nombre total de factures trouvées: " + toutes.size());
        return toutes;
    }
    
    public List<Facture> getUnpaidFactures() {
        return factureRepository.findUnpaidFactures();
    }

    public void updateFactureStatut(Long factureId) {
        Facture facture = factureRepository.findById(factureId)
                .orElseThrow(() -> new RuntimeException("Facture non trouvée"));

        // Somme des paiements validés
        BigDecimal totalPaye = paiementRepository.findValidPaiementsByFactureId(factureId)
                .stream()
                .map(Paiement::getMontant)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int compare = totalPaye.compareTo(facture.getMontantTTC());

        if (totalPaye.compareTo(BigDecimal.ZERO) == 0) {
            facture.setStatut(Facture.StatutFacture.envoyée); // facture envoyée mais aucun paiement
        } else if (compare < 0) {
            facture.setStatut(Facture.StatutFacture.partiellement_payée);
        } else if (compare == 0) {
            facture.setStatut(Facture.StatutFacture.payée);
        } else {
            facture.setStatut(Facture.StatutFacture.payée); // ou "trop_perçue" si tu veux gérer ce cas
        }

        factureRepository.save(facture);
    }

    @Transactional
    public void mettreAJourFacturesEnRetard() {
        List<Facture> factures = factureRepository.findFacturesEnRetard();
        for (Facture f : factures) {
            f.setStatut(Facture.StatutFacture.en_retard);
        }
        factureRepository.saveAll(factures);
        System.out.println("✅ Mise à jour des factures en retard terminée. (" + factures.size() + " modifiées)");
    }

    @Scheduled(cron = "0 0 0 * * ?") // Tous les jours à minuit
    public void tacheQuotidienneFactures() {
        System.out.println("🕛 Vérification quotidienne des factures en retard...");
        mettreAJourFacturesEnRetard();
    }


}
