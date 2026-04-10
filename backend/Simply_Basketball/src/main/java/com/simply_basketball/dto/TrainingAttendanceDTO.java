package com.simply_basketball.dto;

import com.simply_basketball.entity.enums.AttendanceStatus;
import lombok.Data;

@Data
public class TrainingAttendanceDTO {
    private Long attendanceId;
    private Long playerId;
    private String playerName;
    private AttendanceStatus attendanceStatus;
    private Integer performanceRating;
} 