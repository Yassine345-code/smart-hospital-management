package com.hospital.assistant.repository;

import com.hospital.assistant.entity.LigneFacture;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Repository
public interface LigneFactureRepository extends JpaRepository<LigneFacture, Long> {
    
    List<LigneFacture> findByFactureId(Long factureId);
    
    @Modifying
    @Transactional
    @Query("DELETE FROM LigneFacture l WHERE l.facture.id = :factureId")
    void deleteByFactureId(@Param("factureId") Long factureId);
    
    @Query("SELECT l FROM LigneFacture l WHERE l.facture.id = :factureId ORDER BY l.id")
    List<LigneFacture> findByFactureIdOrderById(@Param("factureId") Long factureId);
}
