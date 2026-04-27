package com.hospital.assistant.config;

import com.hospital.assistant.service.DataService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class FactureStartupRunner implements CommandLineRunner {

    private final DataService dataService;

    public FactureStartupRunner(DataService dataService) {
        this.dataService = dataService;
    }

    @Override
    public void run(String... args) {
        System.out.println("🔄 Vérification des statuts des factures au démarrage...");
        dataService.mettreAJourFacturesEnRetard();
    }
}
