package com.hospital.assistant.service;

import com.hospital.assistant.dto.VoiceCommandRequest;
import com.hospital.assistant.dto.VoiceCommandResponse;
import com.hospital.assistant.entity.*;
import com.hospital.assistant.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.regex.Pattern;
import java.util.regex.Matcher;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class EnhancedVoiceCommandService {
    
    @Autowired
    private RendezVousRepository rendezVousRepository;
    
    @Autowired
    private PatientRepository patientRepository;
    
    @Autowired
    private MedicamentRepository medicamentRepository;
    
    @Autowired
    private LitRepository litRepository;
    
    @Autowired
    private HistoriqueCommandesRepository historiqueRepository;
    
    @Autowired
    private MedecinRepository medecinRepository;
    
    @Autowired
    private HospitalisationRepository hospitalisationRepository;
    
    @Autowired
    private FactureRepository factureRepository;
    
    @Autowired
    private PaiementRepository paiementRepository;
    
    // Mapping des nombres en lettres vers chiffres
    private static final Map<String, Integer> UNITES = new HashMap<>();
    private static final Map<String, Integer> DIZAINES = new HashMap<>();
    private static final Map<String, Integer> MULTIPLICATEURS = new HashMap<>();
    static {
        // unités
        UNITES.put("zéro", 0);
        UNITES.put("un", 1);
        UNITES.put("une", 1);
        UNITES.put("deux", 2);
        UNITES.put("trois", 3);
        UNITES.put("quatre", 4);
        UNITES.put("cinq", 5);
        UNITES.put("six", 6);
        UNITES.put("sept", 7);
        UNITES.put("huit", 8);
        UNITES.put("neuf", 9);

        // dizaines
        DIZAINES.put("dix", 10);
        DIZAINES.put("onze", 11);
        DIZAINES.put("douze", 12);
        DIZAINES.put("treize", 13);
        DIZAINES.put("quatorze", 14);
        DIZAINES.put("quinze", 15);
        DIZAINES.put("seize", 16);
        DIZAINES.put("dix-sept", 17);
        DIZAINES.put("dix-huit", 18);
        DIZAINES.put("dix-neuf", 19);
        DIZAINES.put("vingt", 20);
        DIZAINES.put("trente", 30);
        DIZAINES.put("quarante", 40);
        DIZAINES.put("cinquante", 50);
        DIZAINES.put("soixante", 60);
        DIZAINES.put("soixante-dix", 70);
        DIZAINES.put("quatre-vingt", 80);
        DIZAINES.put("quatre-vingt-dix", 90);

        // multiplicateurs
        MULTIPLICATEURS.put("cent", 100);
        MULTIPLICATEURS.put("mille", 1000);
    }

    public static String remplacerNombresDansCommande(String commande) {
        String[] mots = commande.toLowerCase().split("\\s+");
        StringBuilder resultat = new StringBuilder();

        List<String> bufferNombre = new ArrayList<>();

        for (String mot : mots) {
            if (UNITES.containsKey(mot) || DIZAINES.containsKey(mot) || MULTIPLICATEURS.containsKey(mot)) {
                bufferNombre.add(mot);
            } else {
                if (!bufferNombre.isEmpty()) {
                    int nombre = convertirNombreEnLettres(String.join(" ", bufferNombre));
                    resultat.append(nombre).append(" ");
                    bufferNombre.clear();
                }
                resultat.append(mot).append(" ");
            }
        }

        // Traiter si la commande finit par un nombre
        if (!bufferNombre.isEmpty()) {
            int nombre = convertirNombreEnLettres(String.join(" ", bufferNombre));
            resultat.append(nombre);
        }

        return resultat.toString().trim();
    }

    
    public VoiceCommandResponse processCommand(VoiceCommandRequest request) {
        String commande = request.getCommande().toLowerCase().trim();
        String reponse = "";
        String type = "general";
        boolean success = true;
        
        try {
            // Convertir les nombres en lettres vers chiffres
            commande = remplacerNombresDansCommande(commande);
            commande = cleanCommand(commande);
            
            if (isGreeting(commande)) {
                reponse = handleGreeting();
                type = "greeting";
            } else if (isPlanningQuery(commande)) {
                reponse = handlePlanningQuery(commande);
                type = "planning";
            } else if (isPatientQuery(commande)) {
                reponse = handlePatientQuery(commande, request.getCommande());
                type = "patient";
            } else if (isHospitalisationQuery(commande)) {
                reponse = handleHospitalisationQuery(commande);
                type = "hospitalisation";
            } else if (isFacturationQuery(commande)) {
                reponse = handleFacturationQuery(commande);
                type = "facturation";
            } else if (isPaiementQuery(commande)) {
                reponse = handlePaiementQuery(commande);
                type = "paiement";
            } else if (isStockQuery(commande)) {
                reponse = handleStockQuery(commande);
                type = "stock";
            } else if (isBedsQuery(commande)) {
                reponse = handleBedsQuery(commande);
                type = "beds";
            } else if (isEmergencyQuery(commande)) {
                reponse = handleEmergencyQuery(commande);
                type = "emergency";
            } else if (isStaffQuery(commande)) {
                reponse = handleStaffQuery(commande);
                type = "staff";
            } else if (isHelpQuery(commande)) {
                reponse = handleHelpQuery();
                type = "help";
            } else {
                reponse = handleUnknownCommand(commande, request.getCommande());
                success = false;
                type = "unknown";
            }
            
            // Sauvegarder dans l'historique
            HistoriqueCommandes historique = new HistoriqueCommandes(
                request.getCommande(), request.getUtilisateurId(), reponse, type);
            historiqueRepository.save(historique);
            
        } catch (Exception e) {
            reponse = "Désolé, une erreur s'est produite : " + e.getMessage();
            success = false;
            type = "error";
        }
        
        return new VoiceCommandResponse(reponse, type, success);
    }
    
    public static int convertirNombreEnLettres(String texte) {
        String[] mots = texte.toLowerCase().replace("-", " ").split("\\s+");
        int total = 0;
        int courant = 0;

        for (String mot : mots) {
            if (UNITES.containsKey(mot)) {
                courant += UNITES.get(mot);
            } else if (DIZAINES.containsKey(mot)) {
                courant += DIZAINES.get(mot);
            } else if (MULTIPLICATEURS.containsKey(mot)) {
                int mult = MULTIPLICATEURS.get(mot);
                if (courant == 0) courant = 1;
                courant *= mult;
                total += courant;
                courant = 0;
            }
        }

        return total + courant;
    }
    
    private String cleanCommand(String commande) {
        return commande
            .replaceAll("\\b(le|la|les|du|de|des|un|une|pour|avec|dans|sur|par|me|moi)\\b", " ")
            .replaceAll("\\s+", " ")
            .trim();
    }
    
    // Détection des types de commandes
    private boolean isGreeting(String commande) {
        return commande.matches(".*(bonjour|salut|hello|bonsoir).*");
    }
    
    private boolean isPlanningQuery(String commande) {
        return commande.matches(".*(rendez.vous|planning|rdv|consultation).*");
    }
    
    private boolean isPatientQuery(String commande) {
        return commande.matches(".*(patient|dossier|malade).*");
    }
    
    private boolean isHospitalisationQuery(String commande) {
        return commande.matches(".*(hospitalisation|hospitalisé|admis|admission).*");
    }
    
    private boolean isFacturationQuery(String commande) {
        return commande.matches(".*(facture|facturation|montant|coût|prix).*");
    }
    
    private boolean isPaiementQuery(String commande) {
        return commande.matches(".*(paiement|payé|règlement).*");
    }
    
    private boolean isStockQuery(String commande) {
        return commande.matches(".*(stock|médicament|pharmacie).*");
    }
    
    private boolean isBedsQuery(String commande) {
        return commande.matches(".*(lit|chambre|service|disponible).*");
    }
    
    private boolean isEmergencyQuery(String commande) {
        return commande.matches(".*(urgence|alerte|critique).*");
    }
    
    private boolean isStaffQuery(String commande) {
        return commande.matches(".*(équipe|personnel|médecin|docteur).*");
    }
    
    private boolean isHelpQuery(String commande) {
        return commande.matches(".*(aide|help|comment).*");
    }
    
    // Gestionnaires de commandes
    private String handleGreeting() {
        return "🏥 **Bonjour ! Assistant Hospitalier IA**\n\n" +
               "✨ **Modules disponibles** :\n" +
               "👤 **Patients** - Gestion des dossiers\n" +
               "🏥 **Hospitalisation** - Admissions et séjours\n" +
               "💰 **Facturation** - Factures et coûts\n" +
               "💳 **Paiements** - Règlements\n" +
               "📅 **Planning** - Rendez-vous\n" +
               "💊 **Stock** - Médicaments\n" +
               "🛏️ **Lits** - Disponibilité\n\n" +
               "Comment puis-je vous aider ?";
    }
    
    private String handlePlanningQuery(String commande) {
        try {
            // 1️⃣ Convertir la commande en minuscules pour éviter les problèmes de casse
            String commandeLower = commande.toLowerCase();

            // 2️⃣ Déterminer la période recherchée (aujourd'hui par défaut)
            LocalDate dateDebut = LocalDate.now();
            LocalDate dateFin = LocalDate.now();

            if (commandeLower.contains("demain")) {
                dateDebut = LocalDate.now().plusDays(1);
                dateFin = dateDebut;
            }

            // Convertir LocalDate en LocalDateTime pour repository
            LocalDateTime dateDebutTime = dateDebut.atStartOfDay();
            LocalDateTime dateFinTime = dateFin.atTime(23, 59, 59);

            // 3️⃣ Chercher dynamiquement un médecin dans la commande
            List<Medecin> tousMedecins = medecinRepository.findAll();
            Medecin medecinTrouve = null;

            for (Medecin med : tousMedecins) {
                if (commandeLower.contains(med.getNom().toLowerCase()) ||
                    commandeLower.contains(med.getPrenom().toLowerCase())) {
                    medecinTrouve = med;
                    break;
                }
            }

            // 4️⃣ Récupérer les rendez-vous
            List<RendezVous> rdvs;
            if (medecinTrouve != null) {
                rdvs = rendezVousRepository.findByMedecinIdAndDateRange(
                    medecinTrouve.getId(), dateDebutTime, dateFinTime);
            } else if (commandeLower.contains("aujourd'hui") || commandeLower.contains("demain")) {
                rdvs = rendezVousRepository.findByDateRange(dateDebutTime, dateFinTime);
            } else {
                // Aucun médecin trouvé et aucune période précise
                return "❌ Aucun rendez-vous trouvé pour ce médecin.";
            }

            // 5️⃣ Construire la réponse
            if (rdvs.isEmpty()) {
                if (medecinTrouve != null) {
                    return String.format("📅 Dr. %s n'a pas de rendez-vous %s.",
                            medecinTrouve.getNom(),
                            dateDebut.equals(LocalDate.now()) ? "aujourd'hui" : "demain");
                } else {
                    return String.format("📅 Aucun rendez-vous trouvé %s.",
                            dateDebut.equals(LocalDate.now()) ? "aujourd'hui" : "demain");
                }
            } else {
                StringBuilder sb = new StringBuilder();
                if (medecinTrouve != null) {
                    sb.append(String.format("📅 **Dr. %s %s** - %d RDV %s :\n\n",
                            medecinTrouve.getNom(), medecinTrouve.getPrenom(), rdvs.size(),
                            dateDebut.equals(LocalDate.now()) ? "aujourd'hui" : "demain"));
                } else {
                    sb.append(String.format("📅 **%d rendez-vous** %s :\n\n",
                            rdvs.size(),
                            dateDebut.equals(LocalDate.now()) ? "aujourd'hui" : "demain"));
                }

                for (RendezVous rv : rdvs) {
                    sb.append(String.format("🕐 %s - %s avec %s %s (%s)\n",
                            rv.getDate().toLocalTime(),
                            getPatientNomComplet(rv.getPatient()),
                            rv.getMedecin().getPrenom(),
                            rv.getMedecin().getNom(),
                            rv.getObjet()
                    ));
                }

                return sb.toString();
            }

        } catch (Exception e) {
            return "❌ Erreur lors de la récupération du planning : " + e.getMessage();
        }
    }

    private String handlePatientQuery(String commande, String commandeOriginale) {
        Pattern pattern = Pattern.compile("\\b(\\d+)\\b");
        Matcher matcher = pattern.matcher(commande);
        
        if (matcher.find()) {
            try {
                Long patientId = Long.parseLong(matcher.group(1));
                Optional<Patient> patient = patientRepository.findById(patientId);
                
                if (patient.isPresent()) {
                    Patient p = patient.get();
                    int age = java.time.LocalDate.now().getYear() - p.getDateNaissance().getYear();
                    return String.format("👤 **Patient #%d**\n\n" +
                        "📝 **Nom** : %s\n" +
                        "🎂 **Âge** : %d ans\n" +
                        "📞 **Tél** : %s\n" +
                        "🏥 **Dossier** : %s", 
                        p.getId(), 
                        getPatientNomComplet(p), 
                        age,
                        p.getTelephone() != null ? p.getTelephone() : "Non renseigné",
                        p.getDossierMedical());
                } else {
                    return String.format("❌ Patient #%d introuvable", patientId);
                }
            } catch (NumberFormatException e) {
                return "❌ Format d'ID invalide";
            }
        } else {
            List<Patient> patients = patientRepository.findAll();
            return String.format("👥 **%d patients** enregistrés :\n\n%s", 
                patients.size(),
                patients.stream()
                    .map(p -> String.format("👤 #%d - %s", p.getId(), getPatientNomComplet(p)))
                    .collect(Collectors.joining("\n")));
        }
    }
    
    private String handleHospitalisationQuery(String commande) {
        try {
            List<Hospitalisation> hospitalisations = hospitalisationRepository.findAllActive();
            if (!hospitalisations.isEmpty()) {
                return String.format("🏥 **%d patients hospitalisés** :\n\n%s", 
                    hospitalisations.size(),
                    hospitalisations.stream()
                        .map(h -> String.format("👤 %s - %s\n🛏️ Lit %s - %s\n📅 Depuis le %s", 
                            getPatientNomComplet(h.getPatient()),
                            h.getMotifAdmission(),
                            h.getLit().getNumero(),
                            getMedecinNomComplet(h.getMedecin()),
                            h.getDateAdmission().toLocalDate()))
                        .collect(Collectors.joining("\n\n")));
            } else {
                return "🏥 Aucun patient hospitalisé actuellement.";
            }
        } catch (Exception e) {
            return "❌ Erreur lors de la récupération des hospitalisations : " + e.getMessage();
        }
    }
    
    private String handleFacturationQuery(String commande) {
        try {
            if (commande.contains("impayée") || commande.contains("retard")) {
                List<Facture> facturesImpayees = factureRepository.findUnpaidFactures();
                if (!facturesImpayees.isEmpty()) {
                    BigDecimal totalImpaye = factureRepository.getTotalUnpaidAmount();
                    return String.format("💰 **%d factures impayées** :\n\n%s\n\n💸 **Total** : %.2f €", 
                        facturesImpayees.size(),
                        facturesImpayees.stream()
                            .map(f -> String.format("📄 %s - %s - %.2f €", 
                                f.getNumeroFacture(),
                                getPatientNomComplet(f.getPatient()),
                                f.getMontantTTC()))
                            .collect(Collectors.joining("\n")),
                        totalImpaye != null ? totalImpaye : BigDecimal.ZERO);
                } else {
                    return "✅ Aucune facture impayée !";
                }
            } else {
                List<Facture> factures = factureRepository.findAll();
                return String.format("💰 **%d factures** au total.", factures.size());
            }
        } catch (Exception e) {
            return "❌ Erreur lors de la récupération des factures : " + e.getMessage();
        }
    }
    
    private String handlePaiementQuery(String commande) {
        try {
            List<Paiement> paiementsAttente = paiementRepository.findPendingPaiements();
            return String.format("💳 **%d paiements** en attente de validation.", paiementsAttente.size());
        } catch (Exception e) {
            return "❌ Erreur lors de la récupération des paiements : " + e.getMessage();
        }
    }
    
    private String handleStockQuery(String commande) {
        try {
            if (commande.contains("paracétamol")) {
                return getMedicamentStock("Paracétamol");
            } else if (commande.contains("ibuprofène")) {
                return getMedicamentStock("Ibuprofène");
            } else if (commande.contains("amoxicilline")) {
                return getMedicamentStock("Amoxicilline");
            } else {
                List<Medicament> medicaments = medicamentRepository.findAll();
                return String.format("💊 **Stock médicaments** :\n\n%s", 
                    medicaments.stream()
                        .map(m -> String.format("%s **%s** : %d unités", 
                            getStockEmoji(m.getStock()), m.getNom(), m.getStock()))
                        .collect(Collectors.joining("\n")));
            }
        } catch (Exception e) {
            return "❌ Erreur lors de la récupération du stock : " + e.getMessage();
        }
    }
    
    private String getMedicamentStock(String nomMedicament) {
        try {
            Optional<Medicament> medicament = medicamentRepository.findByNomContainingIgnoreCase(nomMedicament);
            if (medicament.isPresent()) {
                Medicament m = medicament.get();
                return String.format("💊 **%s** : %s **%d unités**\n📊 %s", 
                    m.getNom(), 
                    getStockEmoji(m.getStock()), 
                    m.getStock(), 
                    getStockStatus(m.getStock()));
            } else {
                return String.format("❌ Médicament \"%s\" introuvable", nomMedicament);
            }
        } catch (Exception e) {
            return "❌ Erreur lors de la récupération du médicament : " + e.getMessage();
        }
    }
    
    private String getStockEmoji(int stock) {
        if (stock == 0) return "🔴";
        if (stock < 50) return "🟡";
        return "🟢";
    }
    
    private String getStockStatus(int stock) {
        if (stock == 0) return "Rupture de stock";
        if (stock < 50) return "Stock faible";
        return "Stock normal";
    }
    
    private String handleBedsQuery(String commande) {
        try {
            if (commande.contains("cardiologie")) {
                return getServiceInfo("Cardiologie");
            } else if (commande.contains("médecine") || commande.contains("generale")) {
                return getServiceInfo("Médecine Générale");
            } else if (commande.contains("urgence")) {
                return getServiceInfo("Urgences");
            } else if (commande.contains("pédiatrie")) {
                return getServiceInfo("Pédiatrie");
            } else {
                Long totalDisponibles = litRepository.countAllAvailable();
                Long totalLits = litRepository.countAll();
                return String.format("🛏️ **Lits disponibles** : %d/%d\n\n" +
                    "📊 Services :\n" +
                    "• Cardiologie\n• Médecine Générale\n• Urgences\n• Pédiatrie", 
                    totalDisponibles != null ? totalDisponibles : 0L, 
                    totalLits != null ? totalLits : 0L);
            }
        } catch (Exception e) {
            return "❌ Erreur lors de la récupération des lits : " + e.getMessage();
        }
    }
    
    private String getServiceInfo(String service) {
        try {
            Long disponibles = litRepository.countAvailableByService(service);
            Long total = litRepository.countTotalByService(service);
            return String.format("🛏️ **%s** : %d/%d lits disponibles", 
                service, 
                disponibles != null ? disponibles : 0L, 
                total != null ? total : 0L);
        } catch (Exception e) {
            return String.format("❌ Erreur pour le service %s : %s", service, e.getMessage());
        }
    }
    
    private String handleEmergencyQuery(String commande) {
        return "🚨 **URGENCE ACTIVÉE**\n\n" +
               "📞 Contactez le poste 911\n" +
               "👨‍⚕️ Équipe de garde alertée";
    }
    
    private String handleStaffQuery(String commande) {
        try {
            List<Medecin> medecins = medecinRepository.findAll();
            return String.format("👨‍⚕️ **%d médecins** disponibles :\n\n%s", 
                medecins.size(),
                medecins.stream()
                    .map(m -> String.format("• %s - %s", 
                        getMedecinNomComplet(m), 
                        m.getSpecialite()))
                    .collect(Collectors.joining("\n")));
        } catch (Exception e) {
            return "❌ Erreur lors de la récupération du personnel : " + e.getMessage();
        }
    }
    
    private String handleHelpQuery() {
        return "🤖 **AIDE - COMMANDES DISPONIBLES**\n\n" +
               "👤 **PATIENTS** : \"Dossier patient 1\"\n" +
               "🏥 **HOSPITALISATION** : \"Qui est hospitalisé ?\"\n" +
               "💰 **FACTURATION** : \"Factures impayées\"\n" +
               "💳 **PAIEMENTS** : \"Paiements en attente\"\n" +
               "📅 **PLANNING** : \"RDV Dr. Karim\"\n" +
               "💊 **STOCK** : \"Stock paracétamol\"\n" +
               "🛏️ **LITS** : \"Lits cardiologie\"\n" +
               "👨‍⚕️ **PERSONNEL** : \"Équipe disponible\"\n" +
               "🚨 **URGENCE** : \"Urgence\"";
    }
    
    private String handleUnknownCommand(String commande, String commandeOriginale) {
        return String.format("❓ Commande non reconnue : \"%s\"\n\n" +
               "💡 Essayez : \"Aide\" pour voir les commandes", commandeOriginale);
    }
    
    // Méthodes utilitaires pour gérer les noms complets
    private String getPatientNomComplet(Patient patient) {
        if (patient == null) return "Patient inconnu";
        
        if (patient.getPrenom() != null && !patient.getPrenom().trim().isEmpty()) {
            return patient.getPrenom() + " " + patient.getNom();
        }
        return patient.getNom();
    }
    
    private String getMedecinNomComplet(Medecin medecin) {
        if (medecin == null) return "Médecin inconnu";
        
        if (medecin.getPrenom() != null && !medecin.getPrenom().trim().isEmpty()) {
            return "Dr. " + medecin.getPrenom() + " " + medecin.getNom();
        }
        return "Dr. " + medecin.getNom();
    }
}
