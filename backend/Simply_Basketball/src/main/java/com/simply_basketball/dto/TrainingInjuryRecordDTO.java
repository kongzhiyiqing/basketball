package com.simply_basketball.dto;

import com.simply_basketball.entity.enums.InjurySeverity;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class TrainingInjuryRecordDTO {
    private Long trainingId;
    private Long playerId;
    private String injuryDescription;
    private InjurySeverity severity;
} 