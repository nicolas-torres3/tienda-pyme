#!/usr/bin/env bash
# Script de build para Render/Railway (ejecutar desde la carpeta backend/).
set -o errexit

pip install -r requirements.txt
python manage.py collectstatic --no-input
python manage.py migrate
