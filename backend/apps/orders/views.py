import json

import stripe
from django.conf import settings
from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Order
from .serializers import CheckoutSerializer, OrderSerializer
from .services import CheckoutError, create_order_from_cart, mark_order_paid

stripe.api_key = settings.STRIPE_SECRET_KEY


class CheckoutSessionView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # El modo demo aprueba la orden sin cobrar: solo puede existir en desarrollo.
        if not settings.STRIPE_SECRET_KEY and not settings.DEBUG:
            return Response(
                {"detail": "El pago no está disponible en este momento."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        try:
            order = create_order_from_cart(request.user, serializer.validated_data)
        except CheckoutError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        frontend = settings.FRONTEND_URL

        if not settings.STRIPE_SECRET_KEY:
            mark_order_paid(order.id)
            return Response(
                {
                    "mode": "demo",
                    "order_id": order.id,
                    "checkout_url": f"{frontend}/checkout/success?order={order.id}",
                }
            )

        line_items = [
            {
                "price_data": {
                    "currency": "clp",
                    "product_data": {"name": item.product_name},
                    "unit_amount": int(item.unit_price),
                },
                "quantity": item.quantity,
            }
            for item in order.items.all()
        ]
        session = stripe.checkout.Session.create(
            mode="payment",
            line_items=line_items,
            success_url=f"{frontend}/checkout/success?order={order.id}&session_id={{CHECKOUT_SESSION_ID}}",
            cancel_url=f"{frontend}/checkout/cancel?order={order.id}",
            metadata={"order_id": str(order.id)},
            client_reference_id=str(order.id),
        )
        order.stripe_session_id = session.id
        order.save(update_fields=["stripe_session_id"])
        return Response({"mode": "stripe", "order_id": order.id, "checkout_url": session.url})


@csrf_exempt
def stripe_webhook(request):
    if request.method != "POST":
        return HttpResponse(status=405)

    payload = request.body
    sig_header = request.META.get("HTTP_STRIPE_SIGNATURE", "")
    secret = settings.STRIPE_WEBHOOK_SECRET
    # Sin secreto no hay forma de saber si el aviso viene de Stripe, así que se rechaza:
    # aceptarlo permitiría marcar cualquier orden como pagada con un POST.
    if not secret:
        return HttpResponse(status=503)
    try:
        stripe.Webhook.construct_event(payload, sig_header, secret)
        event = json.loads(payload)
    except Exception:
        return HttpResponse(status=400)

    if event["type"] in ("checkout.session.completed", "checkout.session.async_payment_succeeded"):
        session = event["data"]["object"]
        # Con medios de pago diferidos la sesión se completa antes de que el dinero llegue.
        if session.get("payment_status") != "paid":
            return HttpResponse(status=200)
        metadata = session.get("metadata") or {}
        order_id = metadata.get("order_id") or session.get("client_reference_id")
        if order_id and Order.objects.filter(pk=order_id).exists():
            mark_order_paid(order_id, payment_intent=session.get("payment_intent", "") or "")

    return HttpResponse(status=200)


class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related("items")


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related("items")
