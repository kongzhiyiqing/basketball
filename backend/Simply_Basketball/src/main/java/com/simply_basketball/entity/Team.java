package com.simply_basketball.entity;

import com.baomidou.mybatisplus.annotation.*;
import lombok.Data;
import java.time.Year;

/**
 * Team Entity
 */
@Data
@TableName("teams")
public class Team {
    
    @TableId(type = IdType.AUTO)
    private Integer teamId;
    
    private String teamName;
    
    private Year foundedYear;
    
    private String teamIntroduction;

}