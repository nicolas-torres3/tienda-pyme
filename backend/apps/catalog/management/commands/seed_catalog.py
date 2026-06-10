from django.core.management.base import BaseCommand

from apps.catalog.models import Category, Product, ProductImage

CATEGORIES = [
    ("Tecnología", "tecnologia"),
    ("Hogar", "hogar"),
    ("Deportes", "deportes"),
    ("Moda", "moda"),
]

PRODUCTS = [
    ("Audífonos Bluetooth Pro", "TEC-001", 24990, 35, "tecnologia",
     "Audífonos inalámbricos con cancelación de ruido y 30 h de batería."),
    ("Mouse Inalámbrico Ergonómico", "TEC-002", 12990, 60, "tecnologia",
     "Mouse silencioso con sensor de alta precisión."),
    ("Teclado Mecánico RGB", "TEC-003", 39990, 20, "tecnologia",
     "Switches azules, retroiluminación RGB y reposamuñecas."),
    ("Cámara Web Full HD", "TEC-004", 18990, 0, "tecnologia",
     "1080p con micrófono integrado, ideal para videollamadas."),
    ("Set de Sábanas Algodón", "HOG-001", 29990, 25, "hogar",
     "Juego de sábanas 100% algodón, suaves y transpirables."),
    ("Lámpara LED de Escritorio", "HOG-002", 15990, 40, "hogar",
     "Luz regulable en 3 tonos con puerto USB de carga."),
    ("Set de Ollas Antiadherentes", "HOG-003", 49990, 15, "hogar",
     "5 piezas con recubrimiento antiadherente libre de PFOA."),
    ("Mochila Deportiva 30L", "DEP-001", 22990, 30, "deportes",
     "Resistente al agua, con compartimento para notebook."),
    ("Mancuernas Ajustables 20 kg", "DEP-002", 59990, 12, "deportes",
     "Par de mancuernas con discos intercambiables."),
    ("Botella Térmica 750 ml", "DEP-003", 9990, 80, "deportes",
     "Acero inoxidable, mantiene la temperatura 12 horas."),
    ("Polera Deportiva Dry-Fit", "MOD-001", 14990, 50, "moda",
     "Tela transpirable de secado rápido, unisex."),
    ("Zapatillas Urbanas", "MOD-002", 44990, 18, "moda",
     "Diseño minimalista, suela de goma antideslizante."),
]


class Command(BaseCommand):
    help = "Crea categorías y productos de ejemplo (idempotente)."

    def handle(self, *args, **options):
        cats = {}
        for name, slug in CATEGORIES:
            cat, _ = Category.objects.get_or_create(slug=slug, defaults={"name": name})
            cats[slug] = cat
        self.stdout.write(f"Categorías disponibles: {len(cats)}")

        created = 0
        for name, sku, price, stock, cat_slug, desc in PRODUCTS:
            product, was_created = Product.objects.get_or_create(
                sku=sku,
                defaults={
                    "name": name,
                    "price": price,
                    "stock": stock,
                    "category": cats[cat_slug],
                    "description": desc,
                },
            )
            if was_created:
                ProductImage.objects.create(
                    product=product,
                    external_url=f"https://picsum.photos/seed/{sku}/600/600",
                    alt_text=name,
                )
                created += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Productos creados: {created} (total en catálogo: {Product.objects.count()})"
            )
        )
