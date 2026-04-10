package com.simply_basketball.entity.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import lombok.Getter;

/**
 * Player Position Enum
 */
@Getter
public enum PlayerPosition {
    POINT_GUARD("POINT_GUARD", "Point Guard"),
    SHOOTING_GUARD("SHOOTING_GUARD", "Shooting Guard"),
    SMALL_FORWARD("SMALL_FORWARD", "Small Forward"),
    POWER_FORWARD("POWER_FORWARD", "Power Forward"),
    CENTER("CENTER", "Center");

    @EnumValue
    private final String code;
    private final String description;

    PlayerPosition(String code, String description) {
        this.code = code;
        this.description = description;
    }
}