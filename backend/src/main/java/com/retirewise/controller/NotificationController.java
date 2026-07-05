package com.retirewise.controller;

import com.retirewise.common.ApiResponse;
import com.retirewise.entity.Notification;
import com.retirewise.service.NotificationService;
import com.retirewise.util.AuthUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications", description = "Notification management for all roles")
public class NotificationController {

    private final NotificationService notificationService;
    private final AuthUtil authUtil;

    @GetMapping("/me")
    @Operation(summary = "Get all notifications for current user")
    public ResponseEntity<ApiResponse<List<Notification>>> myNotifications() {
        return ResponseEntity.ok(ApiResponse.ok(
                notificationService.getForUser(authUtil.currentUserId())));
    }

    @GetMapping("/me/unread")
    @Operation(summary = "Get unread notifications for current user")
    public ResponseEntity<ApiResponse<List<Notification>>> unread() {
        return ResponseEntity.ok(ApiResponse.ok(
                notificationService.getUnreadForUser(authUtil.currentUserId())));
    }

    @GetMapping("/me/count")
    @Operation(summary = "Get unread notification count")
    public ResponseEntity<ApiResponse<Map<String, Long>>> count() {
        long cnt = notificationService.countUnread(Notification.RecipientType.USER, authUtil.currentUserId());
        return ResponseEntity.ok(ApiResponse.ok(Map.of("unreadCount", cnt)));
    }

    @PatchMapping("/me/mark-all-read")
    @Operation(summary = "Mark all notifications as read")
    public ResponseEntity<ApiResponse<Void>> markAllRead() {
        notificationService.markAllRead(Notification.RecipientType.USER, authUtil.currentUserId());
        return ResponseEntity.ok(ApiResponse.ok("All notifications marked as read"));
    }

    @PatchMapping("/{id}/read")
    @Operation(summary = "Mark a single notification as read")
    public ResponseEntity<ApiResponse<Void>> markOneRead(@PathVariable Long id) {
        notificationService.markOneRead(id);
        return ResponseEntity.ok(ApiResponse.ok("Notification marked as read"));
    }
}
