package com.simply_basketball.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Training Session Entity
 */
@Data
@TableName("training_session")
public class TrainingSession {
    
    @TableId(type = IdType.AUTO)
    private Long trainingId;
    
    private Long coachId;
    
    private String location;
    
    private LocalDate trainingDate;
    
    private LocalTime startTime;
    
    private LocalTime endTime;
    
    private String skillsCovered;
    
    private String activities;
    
    private String weatherCondition;
    
    private Boolean isCancelled;
    
    private String notes;
    
}