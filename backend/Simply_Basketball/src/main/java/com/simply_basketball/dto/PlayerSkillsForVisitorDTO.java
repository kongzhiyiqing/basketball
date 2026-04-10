package com.simply_basketball.dto;

import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class PlayerSkillsForVisitorDTO {
    // Basic Info
    private String playerName;
    private String playerImage;
    private String teamName;
    private String position;
    private Boolean isYouthPlayer;
    private LocalDate birthDate;
    
    // Skills by category
    private List<SkillCategoryDTO> skills;
    
    @Data
    public static class SkillCategoryDTO {
        private Long skillCategoryId;
        private String skillCategoryName;
        private List<SkillItemWithLevel> items;
    }
    
    @Data
    public static class SkillItemWithLevel {
        private Long itemId;
        private String itemName;
        private Integer level;
    }
} 
 
 