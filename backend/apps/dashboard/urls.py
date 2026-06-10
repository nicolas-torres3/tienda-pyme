from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    AdminCategoryViewSet,
    AdminOrderViewSet,
    AdminProductViewSet,
    dashboard_stats,
)

router = DefaultRouter()
router.register("admin/products", AdminProductViewSet, basename="admin-product")
router.register("admin/categories", AdminCategoryViewSet, basename="admin-category")
router.register("admin/orders", AdminOrderViewSet, basename="admin-order")

urlpatterns = [
    path("admin/dashboard/stats/", dashboard_stats, name="admin-dashboard-stats"),
] + router.urls
