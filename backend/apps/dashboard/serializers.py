from rest_framework import serializers

from apps.catalog.models import Category, Product, ProductImage
from apps.orders.serializers import OrderSerializer


class AdminCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug", "parent", "is_active"]
        read_only_fields = ["id", "slug"]


class AdminProductSerializer(serializers.ModelSerializer):
    # Imagen por URL (demo) para crear/editar productos sin subir archivos.
    image_url = serializers.CharField(write_only=True, required=False, allow_blank=True)
    image = serializers.SerializerMethodField(read_only=True)
    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model = Product
        fields = [
            "id", "name", "slug", "description", "price", "compare_at_price",
            "category", "category_name", "sku", "stock", "is_active",
            "image", "image_url", "created_at",
        ]
        read_only_fields = ["id", "slug", "created_at"]

    def get_image(self, obj):
        first = obj.images.first()
        if not first:
            return None
        if first.image:
            request = self.context.get("request")
            return request.build_absolute_uri(first.image.url) if request else first.image.url
        return first.external_url

    def create(self, validated_data):
        image_url = validated_data.pop("image_url", "")
        product = super().create(validated_data)
        if image_url:
            ProductImage.objects.create(product=product, external_url=image_url, alt_text=product.name)
        return product

    def update(self, instance, validated_data):
        image_url = validated_data.pop("image_url", None)
        product = super().update(instance, validated_data)
        if image_url:
            img = product.images.first()
            if img:
                img.external_url = image_url
                img.image = None
                img.save()
            else:
                ProductImage.objects.create(product=product, external_url=image_url, alt_text=product.name)
        return product


class AdminOrderSerializer(OrderSerializer):
    user_email = serializers.EmailField(source="user.email", read_only=True)

    class Meta(OrderSerializer.Meta):
        fields = OrderSerializer.Meta.fields + ["user_email"]
