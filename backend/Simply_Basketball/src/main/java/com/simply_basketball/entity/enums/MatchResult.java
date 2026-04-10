package com.simply_basketball.entity.enums;

import com.baomidou.mybatisplus.annotation.EnumValue;
import lombok.Getter;

/**
 * Match result enumeration
 */
@Getter
public enum MatchResult {
    WIN("WIN", "Finished"),
    LOSE("LOSE", "Finished"),
    DRAW("DRAW", "Finished"),
    NOT_STARTED("NOT_STARTED", "Not started");

    @EnumValue
    private final String code;
    private final String description;

    MatchResult(String code, String description) {
        this.code = code;
        this.description = description;
    }
}