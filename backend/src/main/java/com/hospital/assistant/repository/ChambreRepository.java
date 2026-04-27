package com.hospital.assistant.repository;

import com.hospital.assistant.entity.Chambre;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChambreRepository extends JpaRepository<Chambre, Long> {
    
    @Query("SELECT c FROM Chambre c WHERE c.service.id = :serviceId")
    List<Chambre> findByServiceId(@Param("serviceId") Long serviceId);
    
    @Query("SELECT c FROM Chambre c WHERE c.statut = :statut")
    List<Chambre> findByStatut(@Param("statut") String statut);
    
    @Query("SELECT c FROM Chambre c WHERE c.type = :type")
    List<Chambre> findByType(@Param("type") String type);
    
    @Query("SELECT COUNT(c) FROM Chambre c WHERE c.statut = 'disponible'")
    Long countAvailableChambres();
}
