package com.hospital.assistant.service;

import com.hospital.assistant.dto.LoginRequest;
import com.hospital.assistant.dto.LoginResponse;
import com.hospital.assistant.dto.RegisterRequest;
import com.hospital.assistant.dto.RegisterResponse;
import com.hospital.assistant.entity.Utilisateur;
import com.hospital.assistant.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    
    @Autowired
    private UtilisateurRepository utilisateurRepository;
    
    public LoginResponse authenticate(LoginRequest loginRequest) {
        try {
            Utilisateur utilisateur = utilisateurRepository.findByNom(loginRequest.getNom())
                .orElse(null);
            
            if (utilisateur == null) {
                return new LoginResponse(false, "Utilisateur non trouvé");
            }
            
            if (!utilisateur.isActif()) {
                return new LoginResponse(false, "Compte désactivé");
            }
            
            // Vérification simple du mot de passe (en production, utiliser BCrypt)
            if (!utilisateur.getMotDePasse().equals(loginRequest.getMotDePasse())) {
                return new LoginResponse(false, "Mot de passe incorrect");
            }
            
            return new LoginResponse(true, "Connexion réussie", 
                utilisateur.getId(), utilisateur.getNom(), utilisateur.getRole());
                
        } catch (Exception e) {
            return new LoginResponse(false, "Erreur lors de la connexion: " + e.getMessage());
        }
    }
    
    public RegisterResponse register(RegisterRequest registerRequest) {
        try {
            // Validation des données
            if (registerRequest.getNom() == null || registerRequest.getNom().trim().isEmpty()) {
                return new RegisterResponse(false, "Le nom d'utilisateur est requis");
            }
            
            if (registerRequest.getMotDePasse() == null || registerRequest.getMotDePasse().length() < 4) {
                return new RegisterResponse(false, "Le mot de passe doit contenir au moins 4 caractères");
            }
            
            if (!registerRequest.getMotDePasse().equals(registerRequest.getConfirmMotDePasse())) {
                return new RegisterResponse(false, "Les mots de passe ne correspondent pas");
            }
            
            // Vérifier si l'utilisateur existe déjà
            if (utilisateurRepository.findByNom(registerRequest.getNom()).isPresent()) {
                return new RegisterResponse(false, "Un utilisateur avec ce nom existe déjà");
            }
            
            // Définir le rôle par défaut si non spécifié
            String role = (registerRequest.getRole() != null && !registerRequest.getRole().isEmpty()) 
                ? registerRequest.getRole() : "utilisateur";
            
            // Créer le nouvel utilisateur
            Utilisateur nouvelUtilisateur = new Utilisateur(
                registerRequest.getNom(),
                registerRequest.getMotDePasse(), // En production, encoder avec BCrypt
                role,
                registerRequest.getEmail(),
                registerRequest.getTelephone()
            );
            
            Utilisateur utilisateurSauvegarde = utilisateurRepository.save(nouvelUtilisateur);
            
            return new RegisterResponse(true, "Inscription réussie ! Vous pouvez maintenant vous connecter.", 
                utilisateurSauvegarde.getId(), utilisateurSauvegarde.getNom(), utilisateurSauvegarde.getRole());
                
        } catch (Exception e) {
            return new RegisterResponse(false, "Erreur lors de l'inscription: " + e.getMessage());
        }
    }
    
    public boolean isNomDisponible(String nom) {
        return !utilisateurRepository.findByNom(nom).isPresent();
    }
}
