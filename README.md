# Noova · Tienda de cuidado personal natural

Sitio web y tienda en línea de **Noova**, marca de cosmética natural (jabones, cremas, aceites, shampoo sólido y kits). Incluye la página de la marca, un catálogo con carrito y programa de puntos, un flujo de pago simulado, el rastreo del pedido en mapa y un panel administrativo.

**Sitio en vivo:** https://varez117.github.io/verdevida-shop/

> Es un proyecto de demostración: los pagos, la CLABE, la ficha de pago y el rastreo son simulados. No se procesa dinero real.

## Páginas

| Página | Qué hace |
|---|---|
| `index.html` | Página de la marca: inicio, nosotros, pasos, productos destacados, preguntas frecuentes y contacto |
| `wallet/wallet.html` | Tienda: catálogo de 30 productos con filtros por categoría, calificaciones, stock, ofertas con contador, carrito y NoovaPoints |
| `wallet/pago.html` | Pago: tarjeta (validación Luhn y meses sin intereses), transferencia SPEI (genera CLABE) o efectivo (ficha con código de barras) |
| `wallet/rastreo.html` | Rastreo del pedido con mapa (Leaflet + OpenStreetMap), historial de eventos y calificación |
| `wallet/erp.html` | Panel administrativo: ventas, pedidos pendientes, alertas de stock y productos mejor calificados |

## Funciones principales

- **Inicio de sesión con Google** (Firebase Authentication) y perfil con dirección de envío guardada en Firestore.
- **NoovaPoints:** cada compra suma puntos; 10 puntos equivalen a $1 MXN de descuento.
- **Envío** calculado por peso; gratis en compras mayores a $999 MXN.
- Carrito que se conserva al iniciar sesión.
- Modo claro y oscuro, menú para celular y animaciones al hacer scroll.
- Formulario de contacto mediante [FormSubmit](https://formsubmit.co/) y chat de [Tidio](https://www.tidio.com/).

## Tecnologías

- HTML5, CSS3 y JavaScript (módulos ES)
- Firebase Authentication y Cloud Firestore
- Leaflet + OpenStreetMap, JsBarcode, ScrollReveal
- Remix Icon y Font Awesome
- Python (scripts auxiliares de marketing)

## Uso local

La tienda carga `productos.json` y usa módulos de JavaScript, así que necesita un servidor local (no basta con abrir el archivo):

```bash
git clone https://github.com/Varez117/verdevida-shop.git
cd verdevida-shop
python -m http.server 8000   # y entra a http://localhost:8000
```

Para que el inicio de sesión con Google funcione en local, agrega `localhost` a los dominios autorizados de tu proyecto en la consola de Firebase (*Authentication → Settings → Authorized domains*).

## Scripts de Python

Requieren Python 3.10 o más nuevo.

**`guia.py`** genera la *Guía de Nutrición y Cuidado Personal* en PDF:

```bash
pip install reportlab
python guia.py
```

**`sender.py`** envía campañas de correo en HTML (carrito abandonado, recordatorio de compra o lanzamiento de productos) desde una cuenta de Gmail. Las credenciales **no** van en el código:

1. Crea una [contraseña de aplicación](https://myaccount.google.com/apppasswords) en la cuenta de Gmail que enviará los correos.
2. Crea un archivo `destinatarios.txt` junto al script, con un correo por línea. Este archivo está en `.gitignore` y no se sube al repositorio.
3. Define las variables de entorno y ejecuta:

```bash
# Windows (PowerShell)
$env:NOOVA_CORREO="tu_correo@gmail.com"; $env:NOOVA_PASSWORD="tu contraseña de aplicación"
python sender.py

# Mac / Linux
NOOVA_CORREO="tu_correo@gmail.com" NOOVA_PASSWORD="tu contraseña de aplicación" python sender.py
```

## Estructura

```
index.html            Página de la marca
css/styles.css        Estilos de la página de la marca
js/main.js            Menú, tema, preguntas frecuentes y animaciones
img/                  Imágenes del sitio
wallet/
  wallet.html         Tienda
  app.js              Catálogo, carrito, puntos y Firebase
  productos.json      Catálogo de productos
  pago.html, pago.js  Métodos de pago (simulados)
  rastreo.html        Rastreo del pedido
  erp.html            Panel administrativo
  estilo.css, pago.css
guia.py               Genera la guía en PDF
sender.py             Envío de campañas por correo
```

## Autor

Christo Alvarez ([@Varez117](https://github.com/Varez117))
