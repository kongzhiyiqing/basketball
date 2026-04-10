package com.simply_basketball.entity.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import lombok.Getter;

/**
 * Match Location Enum
 */
@Getter
public enum MatchLocation {
    HOME("HOME", "Home"),
    AWAY("AWAY", "Away");

    @EnumValue
    private final String code;
    private final String description;

    MatchLocation(String code, String description) {
        this.code = code;
        this.description = description;
    }
}