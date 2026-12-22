import hashlib
import hmac
import json
import os
import subprocess
import sys
import time

from django.conf import settings
from django.core.cache import cache
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from apps.cart.models import Cart, CartItem
from apps.catalog.models import Category, Product
from apps.users.models import User

from .models import Order

SECRETO = "whsec_solo_para_pruebas"
ENVIO = {"shipping_name": "Ana", "shipping_address": "Calle 1", "shipping_city": "Antofagasta"}


@override_settings(PASSWORD_HASHERS=["django.contrib.auth.hashers.MD5PasswordHasher"])
class PagoTests(TestCase):
    def setUp(self):
        cache.clear()
        self.user = User.objects.create_user("ana@example.com", "clave-larga-123")
        self.product = Product.objects.create(
            name="Mouse", sku="M1", price=1000, stock=5, category=Category.objects.create(name="Tec")
        )
        self.order = Order.objects.create(user=self.user, total=1000)

    def avisar(self, firma=None, tipo="checkout.session.completed", **sesion):
        datos = {"metadata": {"order_id": str(self.order.pk)}, "payment_status": "paid", **sesion}
        cuerpo = json.dumps({"id": "evt_1", "object": "event", "type": tipo, "data": {"object": datos}})
        if firma is None:
            t = int(time.time())
            v1 = hmac.new(SECRETO.encode(), f"{t}.{cuerpo}".encode(), hashlib.sha256).hexdigest()
            firma = f"t={t},v1={v1}"
        r = self.client.post(
            "/api/webhooks/stripe/", cuerpo, content_type="application/json", HTTP_STRIPE_SIGNATURE=firma
        )
        self.order.refresh_from_db()
        return r.status_code

    @override_settings(STRIPE_WEBHOOK_SECRET="")
    def test_sin_secreto_no_se_acepta_ningun_aviso(self):
        self.assertEqual(self.avisar(firma=""), 503)
        self.assertEqual(self.order.status, "pending")

    @override_settings(STRIPE_WEBHOOK_SECRET=SECRETO)
    def test_firma_falsa_se_rechaza(self):
        self.assertEqual(self.avisar(firma="t=1,v1=abc"), 400)
        self.assertEqual(self.order.status, "pending")

    @override_settings(STRIPE_WEBHOOK_SECRET=SECRETO)
    def test_firma_valida_marca_pagada(self):
        self.assertEqual(self.avisar(), 200)
        self.assertEqual(self.order.status, "paid")

    @override_settings(STRIPE_WEBHOOK_SECRET=SECRETO)
    def test_pago_diferido_espera_el_dinero(self):
        self.assertEqual(self.avisar(payment_status="unpaid"), 200)
        self.assertEqual(self.order.status, "pending")
        self.assertEqual(self.avisar(tipo="checkout.session.async_payment_succeeded"), 200)
        self.assertEqual(self.order.status, "paid")

    def comprar(self):
        cart = Cart.objects.create(user=self.user)
        CartItem.objects.create(cart=cart, product=self.product, quantity=1)
        api = APIClient()
        api.force_authenticate(self.user)
        return api.post("/api/checkout/session/", ENVIO, format="json")

    @override_settings(STRIPE_SECRET_KEY="", DEBUG=False)
    def test_en_produccion_sin_stripe_no_se_regala_la_compra(self):
        self.assertEqual(self.comprar().status_code, 503)
        self.assertEqual(Order.objects.count(), 1)

    @override_settings(STRIPE_SECRET_KEY="", DEBUG=True)
    def test_modo_demo_sigue_en_desarrollo(self):
        r = self.comprar()
        self.assertEqual(r.json()["mode"], "demo")
        self.assertEqual(Order.objects.get(pk=r.json()["order_id"]).status, "paid")


@override_settings(PASSWORD_HASHERS=["django.contrib.auth.hashers.MD5PasswordHasher"])
class ConfiguracionTests(TestCase):
    def test_ingreso_limita_intentos_aunque_cambie_la_ip_declarada(self):
        cache.clear()
        codigos = [
            self.client.post(
                "/api/auth/login/",
                {"email": "x@example.com", "password": "mala"},
                HTTP_X_FORWARDED_FOR=f"10.0.0.{i}, 1.2.3.4",
            ).status_code
            for i in range(11)
        ]
        self.assertEqual(codigos[0], 401)
        self.assertEqual(codigos[-1], 429)

    def test_produccion_no_arranca_con_clave_publicada(self):
        def arrancar(clave):
            env = {**os.environ, "DEBUG": "False", "SECRET_KEY": clave}
            return subprocess.run(
                [sys.executable, "-c", "import config.settings"], cwd=settings.BASE_DIR, env=env, capture_output=True
            )

        for clave in ("", "genera-una-clave-larga-y-aleatoria", "django-insecure-dev-key-no-usar-en-prod"):
            self.assertIn(b"ImproperlyConfigured", arrancar(clave).stderr)
        self.assertEqual(arrancar("una-clave-propia-de-prueba").returncode, 0)
