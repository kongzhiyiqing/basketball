package com.simply_basketball.service;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.simply_basketball.dto.NotificationDTO;
 
public interface NotificationService {
    Page<NotificationDTO> getNotificationList(Integer pageNum, Integer pageSize);
    NotificationDTO getNotificationById(Long notificationId);
    NotificationDTO createNotification(String title, String content);
    NotificationDTO updateNotification(Long notificationId, String title, String content);
    void deleteNotification(Long notificationId);
} 