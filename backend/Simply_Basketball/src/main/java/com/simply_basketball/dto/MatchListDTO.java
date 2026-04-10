package com.simply_basketball.dto;

import lombok.Data;

/**
 * Match List Data Transfer Object
 */
@Data
public class MatchListDTO {
    
    private Long id;
    
    private String date;
    
    private String status;
    
    private String statusText;
    
    private TeamDTO homeTeam;
    
    private TeamDTO awayTeam;
    
    private String score;
    
    private String image;
    
    @Data
    public static class TeamDTO {
        private Integer id;
        private String name;
        private String logo;
    }
}