package com.simply_basketball.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.simply_basketball.entity.enums.MatchLocation;
import com.simply_basketball.entity.enums.MatchResult;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Match Record Entity
 */
@Data
@TableName("matches")
public class Match {
    
    @TableId(type = IdType.AUTO)
    private Long matchId;
    
    private Integer teamId;
    
    private String opponentName;
    
    private MatchLocation location;
    
    private LocalDate gameDate;
    
    private LocalTime kickoffTime;
    
    private MatchResult result;
    
    private String totalScore;
    
    private String matchNotes;
    
    private String firstHalfScore;
    
    private String firstHalfDetails;
    
    private String secondHalfScore;
    
    private String secondHalfDetails;
    
//    @TableLogic
//    private Integer deleted;
}