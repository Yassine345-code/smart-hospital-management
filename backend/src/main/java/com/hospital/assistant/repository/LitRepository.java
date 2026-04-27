package com.hospital.assistant.repository;

import com.hospital.assistant.entity.Lit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface LitRepository extends JpaRepository<Lit, Long> {
    List<Lit> findByStatut(Lit.StatutLit statut);
    List<Lit> findByChambreId(Long chambreId);
    List<Lit> findByTypeLit(Lit.TypeLit typeLit);
    
    @Query("SELECT COUNT(l) FROM Lit l JOIN l.chambre c JOIN c.service s WHERE s.nom = :serviceName AND l.statut = 'disponible'")
    Long countAvailableByService(@Param("serviceName") String serviceName);
    
    @Query("SELECT COUNT(l) FROM Lit l JOIN l.chambre c JOIN c.service s WHERE s.nom = :serviceName")
    Long countTotalByService(@Param("serviceName") String serviceName);
    
    @Query("SELECT COUNT(l) FROM Lit l WHERE l.statut = 'disponible'")
    Long countAllAvailable();
    
    @Query("SELECT COUNT(l) FROM Lit l")
    Long countAll();
}
