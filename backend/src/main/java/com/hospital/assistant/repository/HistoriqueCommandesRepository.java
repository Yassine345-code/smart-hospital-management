package com.hospital.assistant.repository;

import com.hospital.assistant.entity.HistoriqueCommandes;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface HistoriqueCommandesRepository extends JpaRepository<HistoriqueCommandes, Long> {
    List<HistoriqueCommandes> findByUtilisateurIdOrderByTimestampDesc(Long utilisateurId);
}
