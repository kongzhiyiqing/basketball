package com.simply_basketball.entity.enums;

public enum UserRole {
    NON_PLAYER(1, "Non-player member"),
    COACH(3, "Coach"),
    PLAYER(2, "Player member"),
    YOUTH_PLAYER(6, "Youth player member"),
    CHAIRMAN_ASSISTANT(4, "Chairman/Match Assistant"),
    MEMBER_ASSISTANT(5, "Member Assistant");

    private final Integer id;
    private final String description;

    UserRole(Integer id, String description) {
        this.id = id;
        this.description = description;
    }

    public Integer getId() {
        return id;
    }

    public String getDescription() {
        return description;
    }
}