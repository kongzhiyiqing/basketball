package com.simply_basketball.dto;

import lombok.Data;
import java.util.List;

/**
 * Match Detail Data Transfer Object
 */
@Data
public class MatchDetailDTO {
    
    private Long id;
    
    private String homeTeam;
    
    private String awayTeam;
    
    private HalfDetailDTO firstHalf;
    
    private HalfDetailDTO secondHalf;
    
    @Data
    public static class HalfDetailDTO {
        private Integer homeScore;
        private Integer awayScore;
        private List<EventDTO> events;
    }
    
    @Data
    public static class EventDTO {
        private String time;
        private String event;
    }
}