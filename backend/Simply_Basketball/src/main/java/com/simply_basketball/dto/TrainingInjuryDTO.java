package com.simply_basketball.dto;

import com.simply_basketball.entity.enums.InjurySeverity;
import lombok.Data;

@Data
public class TrainingInjuryDTO {
    private Long injuryId;
    private Long playerId;
    private String playerName;
    private String injuryDescription;
    private InjurySeverity severity;
} 