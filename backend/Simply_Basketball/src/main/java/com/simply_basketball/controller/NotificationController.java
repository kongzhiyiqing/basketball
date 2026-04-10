package com.simply_basketball.controller;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.simply_basketball.common.Result;
import com.simply_basketball.dto.NotificationDTO;
import com.simply_basketball.service.DeletePermissionService;
import com.simply_basketball.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final DeletePermissionService deletePermissionService;

    private boolean canDelete() {
        return deletePermissionService.canDelete();
    }

    /**
     * Get the list of notifications with pagination
     * @param pageNum Page number (default is 1)
     * @param pageSize Number of items per page (default is 10)
     * @return Paginated list of notifications
     */
    @GetMapping
    public ResponseEntity<Page<NotificationDTO>> getNotificationList(
            @RequestParam(defaultValue = "1") Integer pageNum,
            @RequestParam(defaultValue = "10") Integer pageSize) {
        return ResponseEntity.ok(notificationService.getNotificationList(pageNum, pageSize));
    }

    @GetMapping("/{id}")
    public Result<NotificationDTO> getNotificationById(@PathVariable("id") Long notificationId) {
        NotificationDTO notification = notificationService.getNotificationById(notificationId);
        if (notification == null) {
            return Result.error("Notification does not exist");
        }
        return Result.success(notification);
    }

    /**
     * Create a new notification
     * @param notificationDTO Notification data transfer object
     * @return The created notification
     */
    @PostMapping("/up")
    public Result<NotificationDTO> createNotification(@RequestBody NotificationDTO notificationDTO) {
        NotificationDTO created = notificationService.createNotification(notificationDTO.getTitle(), notificationDTO.getContent());
        return Result.success(created);
    }

    @PutMapping("/{id}")
    public Result<NotificationDTO> updateNotification(
            @PathVariable("id") Long notificationId,
            @RequestBody NotificationDTO notificationDTO) {
        NotificationDTO updated = notificationService.updateNotification(
                notificationId, notificationDTO.getTitle(), notificationDTO.getContent());
        if (updated == null) {
            return Result.error("Notification does not exist");
        }
        return Result.success(updated);
    }

    /**
     * Delete a notification by its ID
     * @param notificationId The ID of the notification to delete
     * @return Success result
     */
    @DeleteMapping("/delete/{id}")
    public Result<Void> deleteNotification(@PathVariable("id") Long notificationId) {
        if (!canDelete()) {
            return Result.error("No permission to delete notification");
        }
        notificationService.deleteNotification(notificationId);
        return Result.success();
    }
}