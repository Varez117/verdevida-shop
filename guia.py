from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.lib.colors import HexColor
from reportlab.lib import colors
import os

# ==============================
# CONFIGURACIÓN DE COLORES
# ==============================

verde_principal = HexColor("#2E7D32")
verde_secundario = HexColor("#66BB6A")
verde_claro = HexColor("#E8F5E9")
gris_texto = HexColor("#333333")

# ==============================
# CONFIGURACIÓN DEL PDF
# ==============================

archivo_pdf = "Guia_Bienestar_VerdeVida.pdf"

styles = getSampleStyleSheet()

titulo_portada = ParagraphStyle(
    'TituloPortada',
    parent=styles['Title'],
    alignment=1,
    fontSize=36,
    textColor=verde_principal,
    spaceAfter=20
)

subtitulo_portada = ParagraphStyle(
    'SubtituloPortada',
    parent=styles['Normal'],
    alignment=1,
    fontSize=16,
    textColor=gris_texto
)

titulo_seccion = ParagraphStyle(
    'TituloSeccion',
    parent=styles['Heading2'],
    textColor=verde_principal,
    fontSize=20,
    spaceAfter=10
)

texto = ParagraphStyle(
    'Texto',
    parent=styles['BodyText'],
    fontSize=11,
    leading=16,
    textColor=gris_texto
)

destacado = ParagraphStyle(
    'Destacado',
    parent=styles['BodyText'],
    backColor=verde_claro,
    borderPadding=10,
    leading=16
)

# ==============================
# CONTENIDO
# ==============================

contenido = []

# ==============================
# PORTADA
# ==============================

contenido.append(Spacer(1, 6*cm))

contenido.append(Paragraph(
    "Guía de Nutrición y Cuidado Personal",
    titulo_portada
))

contenido.append(Paragraph(
    "Bienestar Natural inspirado en la filosofía VerdeVida",
    subtitulo_portada
))

contenido.append(Spacer(1, 1*cm))

contenido.append(Paragraph(
"""
Esta guía fue creada para ayudarte a comprender de forma sencilla cómo integrar
productos de nutrición y cuidado personal dentro de un estilo de vida saludable.

El enfoque de bienestar integral combina nutrición consciente, hábitos saludables
y cuidado personal natural.
""",
texto))

contenido.append(PageBreak())

# ==============================
# SECCIÓN NUTRICIÓN
# ==============================

contenido.append(Paragraph(
"1. Principios de Nutrición Saludable",
titulo_seccion
))

contenido.append(Paragraph(
"""
Una buena nutrición es la base del bienestar físico y mental. El cuerpo necesita
una combinación equilibrada de nutrientes para mantener energía, concentración
y salud a largo plazo.
""",
texto))

contenido.append(Spacer(1,10))

contenido.append(Paragraph(
"""
<b>Principios fundamentales:</b><br/><br/>

• Priorizar alimentos naturales y frescos.<br/>
• Consumir frutas y verduras diariamente.<br/>
• Mantener hidratación constante.<br/>
• Evitar alimentos ultraprocesados.<br/>
• Mantener horarios de comida equilibrados.
""",
destacado))

contenido.append(Spacer(1,20))

# ==============================
# PRODUCTOS NUTRICIONALES
# ==============================

contenido.append(Paragraph(
"2. Productos Nutricionales",
titulo_seccion
))

contenido.append(Paragraph(
"""
Los productos nutricionales pueden ayudar a complementar la alimentación
cuando el ritmo de vida dificulta mantener una dieta completa.
""",
texto))

contenido.append(Spacer(1,10))

contenido.append(Paragraph(
"""
<b>Beneficios de los suplementos naturales:</b><br/><br/>

• Aportan vitaminas y minerales.<br/>
• Apoyan el sistema inmunológico.<br/>
• Mejoran niveles de energía.<br/>
• Contribuyen al bienestar digestivo.
""",
destacado))

contenido.append(Spacer(1,20))

# ==============================
# CUIDADO PERSONAL
# ==============================

contenido.append(Paragraph(
"3. Cuidado Personal Natural",
titulo_seccion
))

contenido.append(Paragraph(
"""
El cuidado personal es una extensión del bienestar integral. Utilizar productos
naturales ayuda a mantener la piel saludable y proteger el organismo de químicos
innecesarios.
""",
texto))

contenido.append(Spacer(1,10))

contenido.append(Paragraph(
"""
<b>Rutina básica recomendada:</b><br/><br/>

1. Limpieza facial mañana y noche.<br/>
2. Hidratación diaria.<br/>
3. Uso de protector solar.<br/>
4. Productos específicos según tipo de piel.
""",
destacado))

contenido.append(Spacer(1,20))

# ==============================
# TABLA RUTINA DIARIA
# ==============================

contenido.append(Paragraph(
"4. Rutina diaria sugerida",
titulo_seccion
))

tabla_datos = [
["Momento del día","Recomendación"],
["Mañana","Agua, desayuno equilibrado, suplemento nutricional"],
["Mediodía","Comida balanceada con verduras, proteína y carbohidratos"],
["Tarde","Snack saludable y buena hidratación"],
["Noche","Cena ligera y rutina de cuidado personal"]
]

tabla = Table(tabla_datos, colWidths=[6*cm,10*cm])

tabla.setStyle(TableStyle([

("BACKGROUND",(0,0),(-1,0),verde_principal),
("TEXTCOLOR",(0,0),(-1,0),colors.white),

("BACKGROUND",(0,1),(-1,-1),verde_claro),

("GRID",(0,0),(-1,-1),0.5,colors.grey),

("FONTNAME",(0,0),(-1,0),"Helvetica-Bold")

]))

contenido.append(tabla)

contenido.append(Spacer(1,20))

# ==============================
# CONSEJOS FINALES
# ==============================

contenido.append(Paragraph(
"5. Recomendaciones finales",
titulo_seccion
))

contenido.append(Paragraph(
"""
El bienestar se construye con hábitos constantes.

• Mantén una alimentación equilibrada.<br/>
• Consume productos naturales de calidad.<br/>
• Realiza actividad física regularmente.<br/>
• Duerme lo suficiente.<br/>
• Mantén una rutina de cuidado personal.
""",
destacado))

# ==============================
# CREAR DOCUMENTO
# ==============================

doc = SimpleDocTemplate(
archivo_pdf,
pagesize=A4,
rightMargin=2*cm,
leftMargin=2*cm,
topMargin=2*cm,
bottomMargin=2*cm
)

doc.build(contenido)

print("PDF generado correctamente")
print("Ubicación:", os.path.abspath(archivo_pdf))