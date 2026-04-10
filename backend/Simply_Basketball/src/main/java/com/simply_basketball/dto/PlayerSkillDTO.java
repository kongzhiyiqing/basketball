package com.simply_basketball.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PlayerSkillDTO {
    private Long itemId;
    private String itemName;
    private Integer level;
    private String comments;
    private LocalDateTime assessedTime;
} 