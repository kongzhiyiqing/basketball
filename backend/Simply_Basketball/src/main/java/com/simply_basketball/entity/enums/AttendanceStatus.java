package com.simply_basketball.entity.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import lombok.Getter;

/**
 * Attendance Status Enum
 */
@Getter
public enum AttendanceStatus {
    PRESENT("PRESENT", "Present"),
    ABSENT("ABSENT", "Absent"),
    LATE("LATE", "Late"),
    PLANNED("PLANNED", "Planned");

    @EnumValue
    private final String code;
    private final String description;

    AttendanceStatus(String code, String description) {
        this.code = code;
        this.description = description;
    }
}