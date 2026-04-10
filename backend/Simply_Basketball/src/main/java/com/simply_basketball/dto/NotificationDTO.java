package com.simply_basketball.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class NotificationDTO {
    private Long notificationId;
    private String title;
    private String content;
    private LocalDateTime sentAt;
} 