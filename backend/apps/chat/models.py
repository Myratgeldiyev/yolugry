from django.conf import settings
from django.db import models
from django.db.models import Q


class Conversation(models.Model):
    """One chat per trip between its driver and one passenger."""

    trip = models.ForeignKey("trips.Trip", on_delete=models.CASCADE, related_name="conversations")
    driver = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="+")
    passenger = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="+"
    )
    # Highest message id each side has read; unread = newer messages from the other side.
    driver_read_id = models.PositiveBigIntegerField(default=0)
    passenger_read_id = models.PositiveBigIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    # Last activity, for ordering the chat list.
    updated_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-updated_at"]
        constraints = [
            models.UniqueConstraint(fields=["trip", "passenger"], name="chat_once_per_passenger"),
            models.CheckConstraint(
                condition=~Q(driver=models.F("passenger")), name="chat_two_people"
            ),
        ]

    def __str__(self):
        return f"{self.trip_id}: {self.driver} ⇄ {self.passenger}"

    def is_member(self, user) -> bool:
        return user.pk in (self.driver_id, self.passenger_id)

    def other(self, user):
        return self.passenger if user.pk == self.driver_id else self.driver

    def read_id(self, user) -> int:
        return self.driver_read_id if user.pk == self.driver_id else self.passenger_read_id

    def other_read_id(self, user) -> int:
        return self.passenger_read_id if user.pk == self.driver_id else self.driver_read_id


class Message(models.Model):
    conversation = models.ForeignKey(
        Conversation, on_delete=models.CASCADE, related_name="messages"
    )
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="+")
    text = models.TextField(max_length=2000)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["id"]
        indexes = [models.Index(fields=["conversation", "id"])]

    def __str__(self):
        return f"{self.sender}: {self.text[:40]}"
