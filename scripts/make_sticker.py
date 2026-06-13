"""
Generador de figuritas estilo planilla AAAJ.
Uso: python scripts/make_sticker.py <foto> <numero> <nombre> <posicion> <fecha> <lugar> <nacionalidad>
Ejemplo:
  python scripts/make_sticker.py fotos/gimenez.jpg 34 "GIMENEZ ROJAS" DEL 06.03.1999 "SAN JUAN - ARG" ARG
"""
from PIL import Image, ImageDraw, ImageFont
import sys, os

# --- Dimensiones exactas del diseño original (calibradas) ---
CARD_W   = 205
CARD_H   = 282
HEADER_H = 32   # franja blanca superior (bandera + posicion)
DATA_H   = 22   # barra roja con fecha/lugar
NAME_H   = 28   # nameplate blanca inferior
PHOTO_H  = CARD_H - HEADER_H - DATA_H - NAME_H  # = 200px

# Colores extraídos del planilla original
RED      = (215,  38,  61)
WHITE    = (251, 251, 251)
DARK     = ( 20,  20,  20)
GRAY_TOP = (230, 232, 235)
GRAY_BOT = (195, 200, 206)

# Flag pixels ARG (azul-blanco-azul) 26x17px
FLAG_ARG = (74, 172, 223)   # azul celeste
FLAG_CHI_R = (213, 43, 30)  # rojo Chile
FLAG_CHI_B = (0, 56, 168)   # azul Chile

def draw_arg_flag(img, x, y, w=26, h=17):
    draw = ImageDraw.Draw(img)
    third = h // 3
    draw.rectangle([x, y, x+w, y+third],         fill=FLAG_ARG)
    draw.rectangle([x, y+third, x+w, y+2*third],  fill=WHITE)
    draw.rectangle([x, y+2*third, x+w, y+h],      fill=FLAG_ARG)
    # Sol simplificado
    cx, cy = x + w//2, y + h//2
    draw.ellipse([cx-3, cy-3, cx+3, cy+3], fill=(240, 180, 40))

def draw_chi_flag(img, x, y, w=26, h=17):
    draw = ImageDraw.Draw(img)
    half = h // 2
    draw.rectangle([x, y, x+w, y+half],   fill=FLAG_CHI_R)
    draw.rectangle([x, y+half, x+w, y+h], fill=WHITE)
    draw.rectangle([x, y, x+half//2+2, y+half], fill=FLAG_CHI_B)
    draw.ellipse([x+2, y+2, x+half//2, y+half-2], fill=WHITE)

def draw_flag(img, nationality, x, y):
    if nationality == "CHI":
        draw_chi_flag(img, x, y)
    else:
        draw_arg_flag(img, x, y)

def make_sticker(photo_path, number, name, position, birthdate, birthplace, nationality, out_path):
    # --- Lienzo ---
    card = Image.new("RGB", (CARD_W, CARD_H), WHITE)
    draw = ImageDraw.Draw(card)

    # --- 1. HEADER (bandera izq + posicion der) ---
    draw.rectangle([0, 0, CARD_W, HEADER_H], fill=WHITE)
    draw_flag(card, nationality, 6, 8)
    # Borde inferior del header
    draw.line([0, HEADER_H-1, CARD_W, HEADER_H-1], fill=(220,220,220), width=1)

    # Texto posicion
    try:
        font_pos = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 13)
    except:
        font_pos = ImageFont.load_default()
    bbox = draw.textbbox((0,0), position, font=font_pos)
    tw = bbox[2] - bbox[0]
    draw.text((CARD_W - tw - 6, (HEADER_H - (bbox[3]-bbox[1]))//2 - 1),
              position, font=font_pos, fill=DARK)

    # --- 2. FOTO (gradiente de fondo + imagen encima) ---
    for py in range(PHOTO_H):
        ratio = py / PHOTO_H
        r = int(GRAY_TOP[0] + (GRAY_BOT[0]-GRAY_TOP[0])*ratio)
        g = int(GRAY_TOP[1] + (GRAY_BOT[1]-GRAY_TOP[1])*ratio)
        b = int(GRAY_TOP[2] + (GRAY_BOT[2]-GRAY_TOP[2])*ratio)
        draw.line([0, HEADER_H+py, CARD_W, HEADER_H+py], fill=(r,g,b))

    photo = Image.open(photo_path).convert("RGBA")
    # Escalar para que llene la zona de foto manteniendo proporcion
    ph, pw = photo.size[1], photo.size[0]
    scale = max(CARD_W/pw, PHOTO_H/ph)
    new_w, new_h = int(pw*scale), int(ph*scale)
    photo = photo.resize((new_w, new_h), Image.LANCZOS)
    # Centrar horizontalmente, alinear abajo
    px = (CARD_W - new_w)//2
    py_off = HEADER_H + PHOTO_H - new_h  # alinear base de la foto con el data bar
    if py_off > HEADER_H:
        py_off = HEADER_H
    if photo.mode == "RGBA":
        card.paste(photo, (px, py_off), photo.split()[3])
    else:
        card.paste(photo, (px, py_off))

    # --- 3. DATA BAR (roja) ---
    y_data = HEADER_H + PHOTO_H
    draw.rectangle([0, y_data, CARD_W, y_data+DATA_H], fill=RED)
    try:
        font_data = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 9)
    except:
        font_data = ImageFont.load_default()
    data_text = f"{birthdate}  |  {birthplace}"
    bbox = draw.textbbox((0,0), data_text, font=font_data)
    tw = bbox[2]-bbox[0]
    th = bbox[3]-bbox[1]
    draw.text(((CARD_W-tw)//2, y_data+(DATA_H-th)//2), data_text, font=font_data, fill=WHITE)

    # --- 4. NAMEPLATE (blanca) ---
    y_name = y_data + DATA_H
    draw.rectangle([0, y_name, CARD_W, CARD_H], fill=WHITE)
    try:
        font_name = ImageFont.truetype("C:/Windows/Fonts/arialnbi.ttf", 14)
        if not os.path.exists("C:/Windows/Fonts/arialnbi.ttf"):
            font_name = ImageFont.truetype("C:/Windows/Fonts/arialbd.ttf", 14)
    except:
        font_name = ImageFont.load_default()
    name_text = f"{number}. {name}"
    bbox = draw.textbbox((0,0), name_text, font=font_name)
    tw = bbox[2]-bbox[0]
    th = bbox[3]-bbox[1]
    draw.text(((CARD_W-tw)//2, y_name+(NAME_H-th)//2), name_text, font=font_name, fill=DARK)

    # --- Borde sutil alrededor de toda la card ---
    draw.rectangle([0,0,CARD_W-1,CARD_H-1], outline=(200,200,200), width=1)

    card.save(out_path, "PNG")
    print(f"Guardada: {out_path}")

# --- CLI ---
if __name__ == "__main__":
    if len(sys.argv) < 8:
        print("Uso: python scripts/make_sticker.py <foto> <num> <nombre> <pos> <fecha_dd.mm.aaaa> <lugar> <nac_ARG|CHI|...>")
        sys.exit(1)
    photo_path  = sys.argv[1]
    number      = int(sys.argv[2])
    name        = sys.argv[3]
    position    = sys.argv[4]
    birthdate   = sys.argv[5]
    birthplace  = sys.argv[6]
    nationality = sys.argv[7]
    slug = f"{number:02d}-{name.lower().replace(' ','_')}"
    out = os.path.join("public", "stickers", "generadas", f"{slug}.png")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    make_sticker(photo_path, number, name, position, birthdate, birthplace, nationality, out)
