package com.simply_basketball.dto;

import lombok.Data;
import java.time.Year;

@Data
public class TeamDTO {
    // Basic Information
    private Integer teamId;
    private String teamName;
    private Year foundedYear;
    private String teamIntroduction;
    // Statistics
    private Integer totalPlayers;     // Total number of players
    private Integer totalMatches;     // Total number of matches
}