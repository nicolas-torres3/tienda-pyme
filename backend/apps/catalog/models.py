from django.db import models
from django.utils.text import slugify


def unique_slug(instance, base_value):
    base = slugify(base_value)[:200] or "item"
    model = instance.__class__
    slug = base
    counter = 2
    qs = model.objects.exclude(pk=instance.pk)
    while qs.filter(slug=slug).exists():
        slug = f"{base}-{counter}"
        counter += 1
    return slug


class Category(models.Model):
    name = models.CharField("nombre", max_length=120)
    slug = models.SlugField(max_length=140, unique=True, blank=True)
    parent = models.ForeignKey(
        "self",
        null=True,
        blank=True,
        related_name="children",
        on_delete=models.SET_NULL,
        verbose_name="categoría padre",
    )
    image = models.ImageField("imagen", upload_to="categories/", blank=True, null=True)
    is_active = models.BooleanField("activa", default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "categoría"
        verbose_name_plural = "categorías"
        ordering = ["name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slug(self, self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class Product(models.Model):
    name = models.CharField("nombre", max_length=200)
    slug = models.SlugField(max_length=220, unique=True, blank=True)
    description = models.TextField("descripción", blank=True)
    price = models.DecimalField("precio", max_digits=10, decimal_places=0)
    compare_at_price = models.DecimalField(
        "precio anterior", max_digits=10, decimal_places=0, null=True, blank=True
    )
    category = models.ForeignKey(
        Category,
        related_name="products",
        on_delete=models.PROTECT,
        verbose_name="categoría",
    )
    sku = models.CharField("SKU", max_length=50, unique=True)
    stock = models.PositiveIntegerField("stock", default=0)
    is_active = models.BooleanField("activo", default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "producto"
        verbose_name_plural = "productos"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["slug"]),
            models.Index(fields=["is_active"]),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = unique_slug(self, self.name)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name

    @property
    def in_stock(self):
        return self.stock > 0


class ProductImage(models.Model):
    product = models.ForeignKey(
        Product, related_name="images", on_delete=models.CASCADE, verbose_name="producto"
    )
    image = models.ImageField("imagen", upload_to="products/", blank=True, null=True)
    external_url = models.URLField("URL externa", blank=True)
    alt_text = models.CharField("texto alternativo", max_length=160, blank=True)
    order = models.PositiveIntegerField("orden", default=0)

    class Meta:
        verbose_name = "imagen de producto"
        verbose_name_plural = "imágenes de producto"
        ordering = ["order"]

    def __str__(self):
        return f"Imagen de {self.product.name}"
