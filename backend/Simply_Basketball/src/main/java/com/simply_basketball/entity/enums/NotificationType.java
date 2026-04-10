package com.simply_basketball.entity.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import lombok.Getter;

/**
 * Notification Type Enum
 */
@Getter
public enum NotificationType {
    SYSTEM("system", "System Notification"),
    ACTIVITY("activity", "Activity Notification"),
    ALERT("alert", "Alert Notification");

    @EnumValue
    private final String code;
    private final String description;

    NotificationType(String code, String description) {
        this.code = code;
        this.description = description;
    }
}