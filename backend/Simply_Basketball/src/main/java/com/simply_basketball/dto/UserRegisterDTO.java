package com.simply_basketball.dto;

import com.simply_basketball.entity.enums.UserRole;
import lombok.Data;
import java.time.LocalDate;

@Data
public class UserRegisterDTO {
    // Basic user information
    private String username;
    private String password;
    private String email;
    private String phone;
    private String address;
    private LocalDate dateOfBirth;
    private UserRole role;
    
    // Coach information
    private CoachDTO coach;
    
    // Player information
    private PlayerDTO player;
    
    // Youth player information
    private YouthPlayerDTO youthPlayer;
    
    @Data
    public static class CoachDTO {
        private String coachName;
        private String photoUrl;
        private Integer teamId;
    }
    
    @Data
    public static class PlayerDTO {
        private Long playerId;  // Used to store the newly created player ID
        private Integer playerNumber;
        private String playerName;
        private String playerImage;
        private String immediateRelative;  // Immediate relative
        private String immediateRelativePhone;  // Immediate relative phone
        private String doctorName;
        private String doctorAddress;
        private String doctorPhone;
        private String position;  // Enum type in database
        private String medicalHistory;  // Corresponds to medical_history in database
        private Boolean isYouthPlayer;  // Is youth player
        private Integer teamId;  // Team ID
    }
    
    @Data
    public static class YouthPlayerDTO {
        // First guardian information
        private String firstGuardianRelationship;
        private String firstGuardianAddress;
        
        // Second guardian information
        private String secondGuardianName;
        private String secondGuardianRelationship;
        private String secondGuardianAddress;
        private String secondGuardianPhone;
        private LocalDate guardianConsentDate;  // Guardian consent form signing date
        private String consentFormPath;  // Consent form storage path
    }
}