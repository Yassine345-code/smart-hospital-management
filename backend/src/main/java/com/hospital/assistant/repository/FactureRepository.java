package com.hospital.assistant.repository;

import com.hospital.assistant.entity.Facture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.math.BigDecimal;
import java.util.List;

@Repository
public interface FactureRepository extends JpaRepository<Facture, Long> {
    
    @Query("SELECT f FROM Facture f WHERE f.statut IN ('envoyée', 'en_retard')")
    List<Facture> findUnpaidFactures();
    
    @Query("SELECT f FROM Facture f WHERE f.patient.id = :patientId")
    List<Facture> findByPatientId(@Param("patientId") Long patientId);
    
    @Query("SELECT SUM(f.montantTTC) FROM Facture f WHERE f.statut IN ('envoyée', 'en_retard')")
    BigDecimal getTotalUnpaidAmount();
    
    @Query("SELECT COUNT(f) FROM Facture f WHERE f.statut IN ('envoyée', 'en_retard')")
    Long countUnpaidFactures();

    @Query("SELECT f FROM Facture f WHERE f.statut <> 'payée' AND f.dateEcheance < CURRENT_DATE")
    List<Facture> findFacturesEnRetard();

}
