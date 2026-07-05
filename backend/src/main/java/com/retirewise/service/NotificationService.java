package com.retirewise.service;

import com.retirewise.entity.Notification;
import com.retirewise.entity.Trustee;
import com.retirewise.repository.NotificationRepository;
import com.retirewise.repository.TrusteeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepo;
    private final TrusteeRepository trusteeRepo;

    public List<Notification> getForUser(Long userId) {
        return notificationRepo.findByRecipientTypeAndRecipientIdOrderByCreatedAtDesc(
                Notification.RecipientType.USER, userId);
    }

    public List<Notification> getUnreadForUser(Long userId) {
        return notificationRepo.findByRecipientTypeAndRecipientIdAndIsReadFalseOrderByCreatedAtDesc(
                Notification.RecipientType.USER, userId);
    }

    public long countUnread(Notification.RecipientType type, Long id) {
        return notificationRepo.countByRecipientTypeAndRecipientIdAndIsReadFalse(type, id);
    }

    @Transactional
    public void markAllRead(Notification.RecipientType type, Long id) {
        List<Notification> unread = notificationRepo
                .findByRecipientTypeAndRecipientIdAndIsReadFalseOrderByCreatedAtDesc(type, id);
        unread.forEach(n -> n.setIsRead(true));
        notificationRepo.saveAll(unread);
    }

    @Transactional
    public void markOneRead(Long notificationId) {
        notificationRepo.findById(notificationId).ifPresent(n -> {
            n.setIsRead(true);
            notificationRepo.save(n);
        });
    }

    public void sendToUser(Long userId, String title, String message, String type) {
        save(Notification.RecipientType.USER, userId, title, message, type);
    }

    public void sendToTrustee(Long trusteeId, String title, String message, String type) {
        save(Notification.RecipientType.TRUSTEE, trusteeId, title, message, type);
    }

    public void sendToAssetManager(Long amId, String title, String message, String type) {
        save(Notification.RecipientType.ASSET_MANAGER, amId, title, message, type);
    }

    public void sendToAuditor(Long auditorId, String title, String message, String type) {
        save(Notification.RecipientType.AUDITOR, auditorId, title, message, type);
    }

    public void sendToAllTrustees(String title, String message, String type) {
        trusteeRepo.findAll().forEach(t ->
                sendToTrustee(t.getTrusteeId(), title, message, type));
    }

    private void save(Notification.RecipientType type, Long recipientId,
                      String title, String message, String notifType) {
        notificationRepo.save(Notification.builder()
                .recipientType(type).recipientId(recipientId)
                .title(title).message(message)
                .notificationType(notifType)
                .isRead(false).build());
    }
}
