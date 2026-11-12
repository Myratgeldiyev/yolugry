from django.urls import path

from . import views

urlpatterns = [
    path("subscriptions/plans", views.PlanListView.as_view(), name="plans"),
    path("user/subscription", views.UserSubscriptionView.as_view(), name="user-subscription"),
    path("payment/create", views.CreatePaymentView.as_view(), name="payment-create"),
    path("payment/<int:pk>", views.PaymentStatusView.as_view(), name="payment-status"),
    path("payment/stripe/webhook", views.StripeWebhookView.as_view(), name="stripe-webhook"),
    path("giftcard/activate", views.GiftCardActivateView.as_view(), name="giftcard-activate"),
]
