package com.simply_basketball.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.simply_basketball.entity.enums.InjurySeverity;
import lombok.Data;

/**
 * Training Injury Entity
 */
@Data
@TableName("training_injury")
public class TrainingInjury {
    
    @TableId(type = IdType.AUTO)
    private Long injuryId;
    
    @TableField("training_id")
    private Long trainingId;
    
    @TableField("player_id")
    private Long playerId;
    
    @TableField("injury_description")
    private String injuryDescription;
    
    @TableField("severity")
    private InjurySeverity severity;
    
    @TableField("first_aid_provided")
    private String firstAidProvided;
    
    @TableField("referred_to_doctor")
    private Boolean referredToDoctor;
    
    @TableField("follow_up_notes")
    private String followUpNotes;

}