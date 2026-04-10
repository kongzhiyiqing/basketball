package com.simply_basketball.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDate;

/**
 * Youth Player Entity
 */
@Data
@TableName("youth_players")
public class YouthPlayer {
    @TableId(value = "player_id")
    private Long id;
    
    @TableField("first_guardian_relationship")
    private String firstGuardianRelationship;
    
    @TableField("first_guardian_address")
    private String firstGuardianAddress;
    
    @TableField("second_guardian_name")
    private String secondGuardianName;
    
    @TableField("second_guardian_relationship")
    private String secondGuardianRelationship;
    
    @TableField("second_guardian_address")
    private String secondGuardianAddress;
    
    @TableField("second_guardian_phone")
    private String secondGuardianPhone;
    
    @TableField("guardian_consent_date")
    private LocalDate guardianConsentDate;
    
    @TableField("consent_form_path")
    private String consentFormPath;
}