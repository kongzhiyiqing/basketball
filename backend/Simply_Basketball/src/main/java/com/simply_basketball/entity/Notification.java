package com.simply_basketball.entity;

import com.baomidou.mybatisplus.annotation.*;
import com.simply_basketball.entity.enums.NotificationType;
import lombok.Data;
import java.time.LocalDateTime;

/**
 * Notification Entity
 */
@Data
@TableName("notifications")
public class Notification {
    
    @TableId(type = IdType.AUTO)
    private Long notificationId;
    
    private String title;
    
    private String content;
    
    private NotificationType type;
    
    private LocalDateTime sentAt;
    
//    @TableLogic
//    private Integer deleted;
}