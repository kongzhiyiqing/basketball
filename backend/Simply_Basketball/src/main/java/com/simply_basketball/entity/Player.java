package com.simply_basketball.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.simply_basketball.entity.enums.PlayerPosition;
import lombok.Data;
import java.time.LocalDate;

/**
 * Player Entity
 */
@Data
@TableName("players")
public class Player {
    
    @TableId(value = "player_id", type = IdType.AUTO)
    private Long id;
    
    private Long userId;
    
    private Integer teamId;
    
    private String playerName;

    private String playerImage;
    
    private PlayerPosition position;
    
    private String medicalHistory;
    
    private String doctorName;
    
    private String doctorPhone;
    
    private String doctorAddress;
    
    private LocalDate PlayerRegistrationDate;
    
    private Boolean isYouthPlayer;
    
    private String immediateRelative;
    
    private String immediateRelativePhone;
    
//    private Integer PlayerNumber;
//    @TableLogic
//    private Integer deleted;
}