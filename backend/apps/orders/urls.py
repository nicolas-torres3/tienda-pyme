from django.urls import path

from .views import CheckoutSessionView, OrderDetailView, OrderListView, stripe_webhook

urlpatterns = [
    path("checkout/session/", CheckoutSessionView.as_view(), name="checkout-session"),
    path("webhooks/stripe/", stripe_webhook, name="stripe-webhook"),
    path("orders/", OrderListView.as_view(), name="order-list"),
    path("orders/<int:pk>/", OrderDetailView.as_view(), name="order-detail"),
]
