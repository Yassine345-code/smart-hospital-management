package com.hospital.assistant.repository;

import com.hospital.assistant.entity.Service;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ServiceRepository extends JpaRepository<Service, Long> {
    
    @Query("SELECT s FROM Service s WHERE s.nom LIKE %:nom%")
    List<Service> findByNomContaining(String nom);
    
    @Query("SELECT s FROM Service s WHERE s.etage = :etage")
    List<Service> findByEtage(String etage);
}
