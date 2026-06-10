from django.db import connection, transaction

from apps.cart.models import Cart
from apps.catalog.models import Product

from .models import Order, OrderItem


class CheckoutError(Exception):
    pass


def _locked(queryset):
    if connection.features.has_select_for_update:
        return queryset.select_for_update()
    return queryset


@transaction.atomic
def create_order_from_cart(user, shipping):
    cart = Cart.objects.filter(user=user).first()
    if cart is None or not cart.items.exists():
        raise CheckoutError("El carrito está vacío")

    order = Order.objects.create(
        user=user,
        status=Order.Status.PENDING,
        shipping_name=shipping["shipping_name"],
        shipping_address=shipping["shipping_address"],
        shipping_city=shipping["shipping_city"],
        shipping_region=shipping.get("shipping_region", ""),
        shipping_phone=shipping.get("shipping_phone", ""),
    )

    total = 0
    for cart_item in cart.items.select_related("product"):
        product = _locked(Product.objects.all()).get(pk=cart_item.product_id)
        if product.stock < cart_item.quantity:
            raise CheckoutError(f"Sin stock suficiente de {product.name}")
        OrderItem.objects.create(
            order=order,
            product=product,
            product_name=product.name,
            unit_price=product.price,
            quantity=cart_item.quantity,
        )
        total += product.price * cart_item.quantity

    order.total = total
    order.save(update_fields=["total"])
    return order


@transaction.atomic
def mark_order_paid(order_id, payment_intent=""):
    order = _locked(Order.objects.all()).get(pk=order_id)
    if order.status != Order.Status.PENDING:
        return order

    for item in order.items.all():
        if item.product_id is None:
            continue
        product = _locked(Product.objects.all()).get(pk=item.product_id)
        product.stock = max(product.stock - item.quantity, 0)
        product.save(update_fields=["stock"])

    order.status = Order.Status.PAID
    if payment_intent:
        order.stripe_payment_intent = payment_intent
    order.save(update_fields=["status", "stripe_payment_intent", "updated_at"])

    cart = Cart.objects.filter(user=order.user).first()
    if cart is not None:
        cart.items.all().delete()
    return order
