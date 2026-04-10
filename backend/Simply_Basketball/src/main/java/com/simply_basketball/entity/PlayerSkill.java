package com.simply_basketball.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * Player Skill Assessment Entity
 */
@Data
@TableName("player_skill")
public class PlayerSkill {
    
    @TableId(type = IdType.AUTO)
    private Long changeId;
    
    private Long playerId;
    
    private Long itemId;
    
    private Integer level;
    
    private String comments;
    
    @TableField(fill = FieldFill.INSERT)
    private LocalDateTime assessedTime;

}