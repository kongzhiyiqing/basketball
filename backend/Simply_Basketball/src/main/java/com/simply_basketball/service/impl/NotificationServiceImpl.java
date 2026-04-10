package com.simply_basketball.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.simply_basketball.dto.NotificationDTO;
import com.simply_basketball.entity.Notification;
import com.simply_basketball.entity.enums.NotificationType;
import com.simply_basketball.repository.NotificationRepository;
import com.simply_basketball.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;

    @Override
    public Page<NotificationDTO> getNotificationList(Integer pageNum, Integer pageSize) {
        // Create pagination object
        Page<Notification> page = new Page<>(pageNum, pageSize);
        
        // Create query conditions, order by time descending
        LambdaQueryWrapper<Notification> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(Notification::getSentAt);
        
        // Execute pagination query
        Page<Notification> notificationPage = notificationRepository.selectPage(page, wrapper);
        
        // Convert to DTO
        List<NotificationDTO> records = notificationPage.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        
        // Create DTO pagination object
        Page<NotificationDTO> dtoPage = new Page<>(
                notificationPage.getCurrent(),
                notificationPage.getSize(),
                notificationPage.getTotal()
        );
        dtoPage.setRecords(records);
        
        return dtoPage;
    }

    @Override
    public NotificationDTO getNotificationById(Long notificationId) {
        Notification notification = notificationRepository.selectById(notificationId);
        return notification == null ? null : convertToDTO(notification);
    }

    @Override
    public NotificationDTO createNotification(String title, String content) {
        Notification notification = new Notification();
        notification.setTitle(title);
        notification.setContent(content);
        notification.setType(NotificationType.SYSTEM);
        
        notificationRepository.insert(notification);
        return convertToDTO(notification);
    }

    @Override
    public NotificationDTO updateNotification(Long notificationId, String title, String content) {
        Notification existing = notificationRepository.selectById(notificationId);
        if (existing == null) {
            return null;
        }
        existing.setTitle(title);
        existing.setContent(content);
        notificationRepository.updateById(existing);
        return convertToDTO(existing);
    }

    @Override
    public void deleteNotification(Long notificationId) {
        notificationRepository.deleteById(notificationId);
    }

    private NotificationDTO convertToDTO(Notification notification) {
        NotificationDTO dto = new NotificationDTO();
        BeanUtils.copyProperties(notification, dto);
        return dto;
    }
}