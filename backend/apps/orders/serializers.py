from rest_framework import serializers

from .models import Order, OrderItem


class CheckoutSerializer(serializers.Serializer):
    """Datos de envío que llegan al crear el checkout."""

    shipping_name = serializers.CharField(max_length=160)
    shipping_address = serializers.CharField(max_length=255)
    shipping_city = serializers.CharField(max_length=120)
    shipping_region = serializers.CharField(max_length=120, required=False, allow_blank=True)
    shipping_phone = serializers.CharField(max_length=40, required=False, allow_blank=True)


class OrderItemSerializer(serializers.ModelSerializer):
    line_total = serializers.DecimalField(max_digits=12, decimal_places=0, read_only=True)

    class Meta:
        model = OrderItem
        fields = ["id", "product_name", "unit_price", "quantity", "line_total"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "status",
            "status_display",
            "total",
            "currency",
            "shipping_name",
            "shipping_address",
            "shipping_city",
            "shipping_region",
            "shipping_phone",
            "items",
            "created_at",
        ]
