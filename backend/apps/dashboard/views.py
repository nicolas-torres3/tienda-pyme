from django.db.models import Count, F, Sum
from django.db.models.functions import TruncDate
from rest_framework import permissions, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from apps.catalog.models import Category, Product
from apps.orders.models import Order, OrderItem

from .serializers import AdminCategorySerializer, AdminOrderSerializer, AdminProductSerializer

PAID_STATES = [Order.Status.PAID, Order.Status.SHIPPED, Order.Status.DELIVERED]


class AdminProductViewSet(viewsets.ModelViewSet):
    queryset = (
        Product.objects.select_related("category").prefetch_related("images").order_by("-created_at")
    )
    serializer_class = AdminProductSerializer
    permission_classes = [permissions.IsAdminUser]
    pagination_class = None
    search_fields = ["name", "sku"]


class AdminCategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = AdminCategorySerializer
    permission_classes = [permissions.IsAdminUser]
    pagination_class = None


class AdminOrderViewSet(viewsets.ModelViewSet):
    queryset = Order.objects.select_related("user").prefetch_related("items").order_by("-created_at")
    serializer_class = AdminOrderSerializer
    permission_classes = [permissions.IsAdminUser]
    pagination_class = None
    http_method_names = ["get", "patch", "head", "options"]  # lectura + cambio de estado


@api_view(["GET"])
@permission_classes([permissions.IsAdminUser])
def dashboard_stats(request):
    paid = Order.objects.filter(status__in=PAID_STATES)
    revenue = paid.aggregate(total=Sum("total"))["total"] or 0

    top_products = list(
        OrderItem.objects.filter(order__in=paid)
        .values("product_name")
        .annotate(qty=Sum("quantity"), revenue=Sum(F("unit_price") * F("quantity")))
        .order_by("-qty")[:5]
    )
    sales_by_day = list(
        paid.annotate(day=TruncDate("created_at"))
        .values("day")
        .annotate(total=Sum("total"), count=Count("id"))
        .order_by("day")
    )

    return Response(
        {
            "revenue": revenue,
            "orders_total": Order.objects.count(),
            "orders_paid": paid.count(),
            "products_active": Product.objects.filter(is_active=True).count(),
            "low_stock": Product.objects.filter(is_active=True, stock__lte=5).count(),
            "top_products": top_products,
            "sales_by_day": sales_by_day,
        }
    )
