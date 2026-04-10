package com.simply_basketball.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDate;

/**
 * Coach Entity
 */
@Data
@TableName("coaches")
public class Coach {
    
    @TableId(value = "coach_id", type = IdType.AUTO)
    private Long id;
    
    private Long userId;
    
    private String coachName;
    
    private String coachImage;

    private String position;
    
    private LocalDate hireDate;
    
    private Integer teamId;
    
}