package com.hospital.assistant.repository;

import com.hospital.assistant.entity.Paiement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PaiementRepository extends JpaRepository<Paiement, Long> {
    
    @Query("SELECT p FROM Paiement p WHERE p.facture.id = :factureId")
    List<Paiement> findByFactureId(@Param("factureId") Long factureId);
    
    @Query("SELECT SUM(p.montant) FROM Paiement p WHERE p.datePaiement BETWEEN :startDate AND :endDate AND p.statut = 'validé'")
    BigDecimal getTotalPaiementsForPeriod(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT p FROM Paiement p WHERE p.statut = 'en_attente'")
    List<Paiement> findPendingPaiements();

    @Query("SELECT p FROM Paiement p WHERE p.facture.id = :factureId AND p.statut = 'validé'")
    List<Paiement> findValidPaiementsByFactureId(@Param("factureId") Long factureId);

    @Transactional
    @Modifying
    @Query("DELETE FROM Paiement p WHERE p.facture.id = :factureId")
    void deleteByFactureId(@Param("factureId") Long factureId);


}
