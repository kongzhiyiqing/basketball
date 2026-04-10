package com.simply_basketball.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.simply_basketball.entity.enums.AttendanceStatus;
import lombok.Data;

/**
 * Training Attendance Entity
 */
@Data
@TableName("training_attendance")
public class TrainingAttendance {
    
    @TableId(value = "attendance_id", type = IdType.ASSIGN_ID)
    private Long attendanceId;
    
    @TableField("training_id")
    private Long trainingId;
    
    @TableField("player_id")
    private Long playerId;
    
    @TableField("attendance_status")
    private AttendanceStatus attendanceStatus;
    
    @TableField("performance_rating")
    private Integer performanceRating;
}