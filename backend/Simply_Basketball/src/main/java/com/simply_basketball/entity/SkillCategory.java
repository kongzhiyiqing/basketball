package com.simply_basketball.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;

/**
 * Skill Category Entity
 */
@Data
@TableName("skill_category")
public class SkillCategory {
    
    @TableId(type = IdType.INPUT)
    private Long categoryId;
    
    private String categoryName;

}