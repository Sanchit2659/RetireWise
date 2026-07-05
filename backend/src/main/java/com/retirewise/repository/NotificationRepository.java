package com.retirewise.repository;

import com.retirewise.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByRecipientTypeAndRecipientIdOrderByCreatedAtDesc(
            Notification.RecipientType type, Long recipientId);

    List<Notification> findByRecipientTypeAndRecipientIdAndIsReadFalseOrderByCreatedAtDesc(
            Notification.RecipientType type, Long recipientId);

    long countByRecipientTypeAndRecipientIdAndIsReadFalse(
            Notification.RecipientType type, Long recipientId);
}
