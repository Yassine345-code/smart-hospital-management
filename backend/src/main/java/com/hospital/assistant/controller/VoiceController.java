package com.hospital.assistant.controller;

import com.hospital.assistant.dto.VoiceCommandRequest;
import com.hospital.assistant.dto.VoiceCommandResponse;
import com.hospital.assistant.service.EnhancedVoiceCommandService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/voice")
@CrossOrigin(origins = "http://localhost:3000")
public class VoiceController {
    
    @Autowired
    private EnhancedVoiceCommandService enhancedVoiceCommandService;
    
    @PostMapping("/command")
    public ResponseEntity<VoiceCommandResponse> processVoiceCommand(@RequestBody VoiceCommandRequest request) {
        VoiceCommandResponse response = enhancedVoiceCommandService.processCommand(request);
        return ResponseEntity.ok(response);
    }
    
    @PostMapping("/text-command")
    public ResponseEntity<VoiceCommandResponse> processTextCommand(@RequestBody VoiceCommandRequest request) {
        // Même traitement pour les commandes texte et vocales
        VoiceCommandResponse response = enhancedVoiceCommandService.processCommand(request);
        return ResponseEntity.ok(response);
    }
}
