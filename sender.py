import smtplib
import ssl
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import sys

def enviar_correo_noova(remitente, password, destinatarios, asunto, contenido_html, contenido_texto):
    """
    Envía un correo electrónico profesional con formato HTML a múltiples destinatarios,
    personalizando el saludo con el nombre extraído del correo.
    """
    smtp_server = "smtp.gmail.com"
    port = 465  # Puerto para SSL
    contexto = ssl.create_default_context()

    try:
        print("\nConectando al servidor SMTP de Gmail...")
        with smtplib.SMTP_SSL(smtp_server, port, context=contexto) as server:
            server.login(remitente, password)
            print("Autenticación exitosa.")

            for destinatario in destinatarios:
                # 1. Extraer el nombre de usuario (todo lo que está antes del @)
                nombre_usuario = destinatario.split('@')[0]
                
                # 2. Reemplazar la etiqueta en las plantillas con el nombre real
                html_personalizado = contenido_html.replace("[NOMBRE_USUARIO]", nombre_usuario)
                texto_personalizado = contenido_texto.replace("[NOMBRE_USUARIO]", nombre_usuario)

                mensaje = MIMEMultipart("alternative")
                mensaje["Subject"] = asunto
                mensaje["From"] = f"Noova <{remitente}>"
                mensaje["To"] = destinatario

                # 3. Adjuntar el contenido ya personalizado
                parte_texto = MIMEText(texto_personalizado, "plain")
                parte_html = MIMEText(html_personalizado, "html")

                # El HTML va al final para que sea el formato preferido por el cliente de correo
                mensaje.attach(parte_texto)
                mensaje.attach(parte_html)

                server.sendmail(remitente, destinatario, mensaje.as_string())
                print(f"✅ Correo enviado exitosamente a: {destinatario} (Hola {nombre_usuario})")
                
    except smtplib.SMTPAuthenticationError:
        print("❌ Error de autenticación: Verifica tu contraseña de aplicación.")
    except Exception as e:
        print(f"❌ Ocurrió un error inesperado: {e}")

# ==========================================
# PLANTILLAS DE CORREO (PROFESIONALES)
# ==========================================

# Estilos base reutilizables para el HTML
ESTILOS_GLOBALES = """
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f4f7f6; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
    .wrapper { width: 100%; table-layout: fixed; background-color: #f4f7f6; padding-bottom: 40px; }
    .main { background-color: #ffffff; margin: 0 auto; width: 100%; max-width: 600px; border-spacing: 0; color: #333333; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); margin-top: 40px;}
    .header { background-color: #2E7D32; padding: 30px 20px; text-align: center; }
    .header h1 { color: #ffffff; margin: 0; font-size: 28px; letter-spacing: 2px; text-transform: uppercase; font-weight: 600; }
    .header p { color: #A5D6A7; margin: 5px 0 0 0; font-size: 14px; letter-spacing: 1px; }
    .content { padding: 40px 30px; line-height: 1.8; }
    .content h2 { color: #2E7D32; font-size: 22px; margin-top: 0; margin-bottom: 20px; }
    .content p { font-size: 16px; margin-bottom: 20px; color: #555555; }
    .highlight-box { background-color: #E8F5E9; border-left: 4px solid #4CAF50; padding: 15px 20px; margin: 25px 0; border-radius: 0 4px 4px 0; }
    .highlight-box p { margin: 0; color: #2E7D32; font-weight: bold; font-size: 18px; text-align: center; }
    .btn-container { text-align: center; margin: 35px 0 20px 0; }
    .btn { background-color: #4CAF50; color: #ffffff !important; text-decoration: none; padding: 15px 35px; border-radius: 30px; font-weight: bold; font-size: 16px; display: inline-block; transition: background-color 0.3s; }
    .footer { background-color: #333333; padding: 30px 20px; text-align: center; color: #aaaaaa; font-size: 13px; }
    .footer p { margin: 5px 0; }
    .footer a { color: #81C784; text-decoration: none; }
    .eco-note { color: #81C784; font-style: italic; font-size: 12px; margin-top: 20px; border-top: 1px solid #444; padding-top: 15px;}
"""

# --- 1. PLANTILLA: DESCUENTO (CARRITO ABANDONADO) ---
ASUNTO_1 = "Completa tu estilo de vida sostenible 🌱 - 5% de Descuento"
TEXTO_1 = "Hola [NOMBRE_USUARIO], notamos que dejaste algunos productos en tu carrito. Usa el código: NOOVA5 para un 5% de descuento."
HTML_1 = f"""
<!DOCTYPE html>
<html><head><meta charset="UTF-8"><style>{ESTILOS_GLOBALES}</style></head><body>
    <div class="wrapper">
        <table class="main">
            <tr><td class="header">
                <h1>NOOVA</h1>
                <p>Naturaleza & Sostenibilidad</p>
            </td></tr>
            <tr><td class="content">
                <h2>¡Tus productos te esperan!</h2>
                <p>Hola <strong>[NOMBRE_USUARIO]</strong>,</p>
                <p>Notamos que dejaste algunos de nuestros productos naturales en tu carrito de compras. En <strong>Noova</strong> sabemos que cada pequeño paso hacia un consumo más consciente cuenta, y queremos ayudarte a dar el siguiente.</p>
                <p>Para que puedas completar tu compra, hemos activado un beneficio exclusivo para ti:</p>
                <div class="highlight-box">
                    <p>Obtén un 5% de descuento usando el código:<br><span style="font-size: 24px; color: #1B5E20; display: block; margin-top: 10px;">NOOVA5</span></p>
                </div>
                <div class="btn-container">
                    <a href="https://tutiendanoova.com/carrito" class="btn">Recuperar mi carrito</a>
                </div>
                <p style="text-align: center; font-size: 14px; color: #888;">Este código es válido por las próximas 48 horas.</p>
            </td></tr>
            <tr><td class="footer">
                <p>© 2026 Noova. Todos los derechos reservados.</p>
                <p>¿Tienes dudas? Contáctanos a <a href="mailto:noovaromui@gmail.com">noovaromui@gmail.com</a></p>
                <p class="eco-note">🌳 Piensa en el medio ambiente antes de imprimir este correo.</p>
            </td></tr>
        </table>
    </div>
</body></html>
"""

# --- 2. PLANTILLA: RECORDATORIO DE COMPRA ---
ASUNTO_2 = "¿Es hora de reabastecer tu producto favorito? ♻️"
TEXTO_2 = "Hola [NOMBRE_USUARIO]. Según nuestros registros, tu producto Noova podría estar por terminarse. ¿Quieres pedir uno nuevo?"
HTML_2 = f"""
<!DOCTYPE html>
<html><head><meta charset="UTF-8"><style>{ESTILOS_GLOBALES} .header {{ background-color: #F57C00; }} .btn {{ background-color: #F57C00; }} .highlight-box {{ background-color: #FFF3E0; border-left-color: #FF9800; }} .highlight-box p {{ color: #E65100; }}</style></head><body>
    <div class="wrapper">
        <table class="main">
            <tr><td class="header">
                <h1>NOOVA</h1>
                <p>Naturaleza & Sostenibilidad</p>
            </td></tr>
            <tr><td class="content">
                <h2 style="color: #F57C00;">Mantén tu racha saludable</h2>
                <p>Hola <strong>[NOMBRE_USUARIO]</strong>,</p>
                <p>Esperamos que estés disfrutando al máximo tus productos Noova. Según nuestros registros de consumo, calculamos que tu último pedido podría estar por agotarse pronto.</p>
                <p>Mantener tus hábitos saludables es clave, por eso te facilitamos el proceso de reabastecimiento para que no te quedes ni un solo día sin tus esenciales.</p>
                <div class="highlight-box">
                    <p>📦 Entregas rápidas y empaques 100% compostables.</p>
                </div>
                <div class="btn-container">
                    <a href="https://tutiendanoova.com/mi-cuenta" class="btn">Reabastecer con un clic</a>
                </div>
            </td></tr>
            <tr><td class="footer">
                <p>© 2026 Noova. Todos los derechos reservados.</p>
                <p>¿Ya no deseas recibir recordatorios? <a href="#">Ajusta tus preferencias aquí</a>.</p>
                <p class="eco-note">🌳 Piensa en el medio ambiente antes de imprimir este correo.</p>
            </td></tr>
        </table>
    </div>
</body></html>
"""

# --- 3. PLANTILLA: INVITACIÓN / NUEVOS PRODUCTOS ---
ASUNTO_3 = "Descubre la nueva línea de bienestar Noova 🌿"
TEXTO_3 = "Hola [NOMBRE_USUARIO]. Te invitamos a conocer nuestros nuevos kits sostenibles y suplementos naturales. Visita nuestra tienda."
HTML_3 = f"""
<!DOCTYPE html>
<html><head><meta charset="UTF-8"><style>{ESTILOS_GLOBALES} .header {{ background-color: #0277BD; }} .btn {{ background-color: #0288D1; }} .highlight-box {{ background-color: #E1F5FE; border-left-color: #03A9F4; }} .highlight-box p {{ color: #01579B; }}</style></head><body>
    <div class="wrapper">
        <table class="main">
            <tr><td class="header">
                <h1>NOOVA</h1>
                <p>Naturaleza & Sostenibilidad</p>
            </td></tr>
            <tr><td class="content">
                <h2 style="color: #0277BD;">Explora lo nuevo de Noova</h2>
                <p>Hola <strong>[NOMBRE_USUARIO]</strong>,</p>
                <p>Nuestra comunidad sigue creciendo y con ella nuestro compromiso de ofrecerte las mejores alternativas para un estilo de vida consciente.</p>
                <p>Nos emociona presentarte nuestras más recientes incorporaciones al catálogo. Desde nuestros nuevos <strong>Kits de Regalo Sostenible</strong> hasta los tés artesanales frescos.</p>
                <div class="highlight-box">
                    <p>✨ Productos elaborados bajo demanda para garantizar la máxima frescura y calidad.</p>
                </div>
                <div class="btn-container">
                    <a href="https://tutiendanoova.com/novedades" class="btn">Ver el nuevo catálogo</a>
                </div>
                <p>Como siempre, agradecemos tu confianza en nuestro ecosistema digital de bienestar.</p>
            </td></tr>
            <tr><td class="footer">
                <p>© 2026 Noova. Todos los derechos reservados.</p>
                <p>Conecta con nosotros en redes sociales o <a href="#">visita nuestro blog</a>.</p>
                <p class="eco-note">🌳 Piensa en el medio ambiente antes de imprimir este correo.</p>
            </td></tr>
        </table>
    </div>
</body></html>
"""

# ==========================================
# CONFIGURACIÓN Y EJECUCIÓN (MENÚ)
# ==========================================
if __name__ == "__main__":
    # Las credenciales NO se escriben en el código (el repositorio es público).
    # Antes de ejecutar, define estas variables de entorno:
    #   NOOVA_CORREO        -> correo remitente (Gmail)
    #   NOOVA_PASSWORD      -> contraseña de aplicación de Gmail
    # Y crea un archivo "destinatarios.txt" (un correo por línea) junto a este script.
    # Ese archivo está en .gitignore para no publicar correos de clientes.
    import os

    CORREO_REMITENTE = os.environ.get("NOOVA_CORREO", "noovaromui@gmail.com")
    PASSWORD_REMITENTE = os.environ.get("NOOVA_PASSWORD")

    if not PASSWORD_REMITENTE:
        print("❌ Falta la variable de entorno NOOVA_PASSWORD (contraseña de aplicación de Gmail).")
        sys.exit(1)

    ruta_destinatarios = os.path.join(os.path.dirname(os.path.abspath(__file__)), "destinatarios.txt")
    if not os.path.exists(ruta_destinatarios):
        print(f"❌ No se encontró {ruta_destinatarios}. Crea el archivo con un correo por línea.")
        sys.exit(1)

    with open(ruta_destinatarios, encoding="utf-8") as f:
        LISTA_DESTINATARIOS = [linea.strip() for linea in f if linea.strip() and not linea.startswith("#")]

    print("🌿 --- SISTEMA DE CORREOS NOOVA --- 🌿")
    print("¿Qué tipo de campaña deseas enviar hoy?")
    print("1. Correo de Descuento (Recuperación de carrito 5%)")
    print("2. Recordatorio de Compra (Reabastecimiento de producto)")
    print("3. Invitación a conocer nuevos productos (Lanzamiento)")
    print("0. Salir")
    
    opcion = input("\nIngresa el número de tu elección (0/1/2/3): ")

    # Asignar la plantilla según la elección
    if opcion == '1':
        asunto_elegido = ASUNTO_1
        html_elegido = HTML_1
        texto_elegido = TEXTO_1
    elif opcion == '2':
        asunto_elegido = ASUNTO_2
        html_elegido = HTML_2
        texto_elegido = TEXTO_2
    elif opcion == '3':
        asunto_elegido = ASUNTO_3
        html_elegido = HTML_3
        texto_elegido = TEXTO_3
    elif opcion == '0':
        print("Saliendo del sistema...")
        sys.exit()
    else:
        print("❌ Opción no válida. Por favor ejecuta el script de nuevo.")
        sys.exit()

    # Ejecutar el envío con los datos seleccionados
    enviar_correo_noova(
        remitente=CORREO_REMITENTE,
        password=PASSWORD_REMITENTE,
        destinatarios=LISTA_DESTINATARIOS,
        asunto=asunto_elegido,
        contenido_html=html_elegido,
        contenido_texto=texto_elegido
    )