package com.hospital.assistant.repository;

import com.hospital.assistant.entity.RendezVous;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface RendezVousRepository extends JpaRepository<RendezVous, Long> {
    
    @Query("SELECT r FROM RendezVous r WHERE r.medecin.id = :medecinId AND DATE(r.dateRdv) = CURRENT_DATE")
    List<RendezVous> findByMedecinIdAndToday(@Param("medecinId") Long medecinId);
    
    @Query("SELECT r FROM RendezVous r WHERE (r.medecin.nom LIKE %:nomMedecin% OR r.medecin.prenom LIKE %:nomMedecin%) AND DATE(r.dateRdv) = CURRENT_DATE")
    List<RendezVous> findByMedecinNomContainingAndToday(@Param("nomMedecin") String nomMedecin);
    
    @Query("SELECT r FROM RendezVous r WHERE DATE(r.dateRdv) = CURRENT_DATE")
    List<RendezVous> findTodayRendezVous();
    
    @Query("SELECT r FROM RendezVous r WHERE r.dateRdv BETWEEN :startDate AND :endDate")
    List<RendezVous> findByDateRange(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT r FROM RendezVous r WHERE r.patient.id = :patientId")
    List<RendezVous> findByPatientId(@Param("patientId") Long patientId);
    
    @Query("SELECT r FROM RendezVous r WHERE r.medecin.id = :medecinId")
    List<RendezVous> findByMedecinId(@Param("medecinId") Long medecinId);

        // Récupérer tous les rendez-vous d'un médecin sur une période donnée
    @Query("SELECT r FROM RendezVous r WHERE r.medecin.id = :medecinId AND r.dateRdv BETWEEN :startDate AND :endDate")
    List<RendezVous> findByMedecinIdAndDateRange(@Param("medecinId") Long medecinId,
                                                @Param("startDate") LocalDateTime startDate,
                                                @Param("endDate") LocalDateTime endDate);

    // Récupérer tous les rendez-vous d’un patient sur une période
    @Query("SELECT r FROM RendezVous r WHERE r.patient.id = :patientId AND r.dateRdv BETWEEN :startDate AND :endDate")
    List<RendezVous> findByPatientIdAndDateRange(@Param("patientId") Long patientId,
                                                 @Param("startDate") LocalDateTime startDate,
                                                 @Param("endDate") LocalDateTime endDate);

    // Récupérer les rendez-vous d’aujourd’hui pour un patient spécifique
    @Query("SELECT r FROM RendezVous r WHERE r.patient.id = :patientId AND DATE(r.dateRdv) = CURRENT_DATE")
    List<RendezVous> findTodayByPatientId(@Param("patientId") Long patientId);

    // Compter le nombre total de rendez-vous programmés pour un médecin
    @Query("SELECT COUNT(r) FROM RendezVous r WHERE r.medecin.id = :medecinId")
    Long countByMedecinId(@Param("medecinId") Long medecinId);

    // Récupérer les rendez-vous passés pour un médecin
    @Query("SELECT r FROM RendezVous r WHERE r.medecin.id = :medecinId AND r.dateRdv < CURRENT_DATE")
    List<RendezVous> findPastRendezVousByMedecinId(@Param("medecinId") Long medecinId);

    // Récupérer les rendez-vous futurs pour un médecin
    @Query("SELECT r FROM RendezVous r WHERE r.medecin.id = :medecinId AND r.dateRdv > CURRENT_DATE")
    List<RendezVous> findFutureRendezVousByMedecinId(@Param("medecinId") Long medecinId);
}
