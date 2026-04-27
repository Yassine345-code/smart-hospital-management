package com.hospital.assistant.repository;

import com.hospital.assistant.entity.Hospitalisation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface HospitalisationRepository extends JpaRepository<Hospitalisation, Long> {
    
    @Query("SELECT h FROM Hospitalisation h WHERE h.statut = 'en_cours'")
    List<Hospitalisation> findAllActive();
    
    @Query("SELECT h FROM Hospitalisation h WHERE h.patient.id = :patientId")
    List<Hospitalisation> findByPatientId(@Param("patientId") Long patientId);
    
    @Query("SELECT h FROM Hospitalisation h WHERE h.medecin.id = :medecinId AND h.statut = 'en_cours'")
    List<Hospitalisation> findActiveByMedecinId(@Param("medecinId") Long medecinId);
    
    @Query("SELECT COUNT(h) FROM Hospitalisation h WHERE h.statut = 'en_cours'")
    Long countActive();
}
