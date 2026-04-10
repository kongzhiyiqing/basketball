package com.simply_basketball.dto;

import com.simply_basketball.entity.enums.PlayerPosition;
import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class PlayerDetailDTO {
    // Basic Info
    private Long id;
    private String playerName;
    private String playerImage;
    private PlayerPosition position;
    private Integer teamId;
    private String teamName;
    private Boolean isYouthPlayer;
    
    // Medical Info
    private String medicalHistory;
    private String doctorName;
    private String doctorPhone;
    private String doctorAddress;
    
    // Registration Info
    private LocalDate PlayerRegistrationDate;
//    private Integer PlayerNumber;
    private String immediateRelative;
    private String immediateRelativePhone;
    
    // Youth Player Info (null if not youth player)
    private String firstGuardianRelationship;
    private String firstGuardianAddress;
    private String secondGuardianName;
    private String secondGuardianRelationship;
    private String secondGuardianAddress;
    private String secondGuardianPhone;
    private LocalDate guardianConsentDate;
    private String consentFormPath;
    
    // Skill Assessments
    private List<PlayerSkillDTO> skills;
} 