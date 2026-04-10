package com.simply_basketball.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

/**
 * Skill Item Entity
 */
@Data
@TableName("skill_item")
public class SkillItem {
    
    @TableId(type = IdType.INPUT)
    private Long itemId;
    
    private Long categoryId;
    
    private String itemName;

}