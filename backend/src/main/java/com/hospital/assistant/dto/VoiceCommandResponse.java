package com.hospital.assistant.dto;

public class VoiceCommandResponse {
    private String reponse;
    private String type;
    private boolean success;
    
    // Constructeurs
    public VoiceCommandResponse() {}
    
    public VoiceCommandResponse(String reponse, String type, boolean success) {
        this.reponse = reponse;
        this.type = type;
        this.success = success;
    }
    
    // Getters et Setters
    public String getReponse() { return reponse; }
    public void setReponse(String reponse) { this.reponse = reponse; }
    
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    
    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
}
