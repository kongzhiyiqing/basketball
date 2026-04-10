package com.simply_basketball.dto;

import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class SkillAssessmentDTO {
    private Long playerId;
    private List<SkillItemAssessment> assessments;
    
    @Data
    public static class SkillItemAssessment {
        private Long itemId;
        private Integer level;
        private String comments;
    }
} 