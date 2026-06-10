from rest_framework import permissions, status
from rest_framework.generics import get_object_or_404
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.catalog.models import Product

from .models import Cart, CartItem
from .serializers import AddItemSerializer, CartSerializer, UpdateItemSerializer


def get_user_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


def cart_response(cart, request, status_code=status.HTTP_200_OK):
    return Response(CartSerializer(cart, context={"request": request}).data, status=status_code)


def cap_to_stock(item):
    if item.product.stock > 0 and item.quantity > item.product.stock:
        item.quantity = item.product.stock


class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return cart_response(get_user_cart(request.user), request)


class CartItemsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        cart = get_user_cart(request.user)
        serializer = AddItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = serializer.validated_data["product"]
        quantity = serializer.validated_data["quantity"]

        item, created = CartItem.objects.get_or_create(
            cart=cart, product=product, defaults={"quantity": quantity}
        )
        if not created:
            item.quantity += quantity
        cap_to_stock(item)
        item.save()
        return cart_response(cart, request, status.HTTP_201_CREATED)


class CartItemDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        cart = get_user_cart(request.user)
        item = get_object_or_404(CartItem, pk=pk, cart=cart)
        serializer = UpdateItemSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        item.quantity = serializer.validated_data["quantity"]
        cap_to_stock(item)
        item.save()
        return cart_response(cart, request)

    def delete(self, request, pk):
        cart = get_user_cart(request.user)
        item = get_object_or_404(CartItem, pk=pk, cart=cart)
        item.delete()
        return cart_response(cart, request)


class CartMergeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        cart = get_user_cart(request.user)
        for raw in request.data.get("items", []):
            product = Product.objects.filter(pk=raw.get("product"), is_active=True).first()
            if product is None:
                continue
            quantity = int(raw.get("quantity", 1) or 1)
            if quantity < 1:
                continue
            item, created = CartItem.objects.get_or_create(
                cart=cart, product=product, defaults={"quantity": quantity}
            )
            if not created:
                item.quantity += quantity
            cap_to_stock(item)
            item.save()
        return cart_response(cart, request)
