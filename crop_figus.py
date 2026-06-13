from PIL import Image
import os

src = r"C:\Users\feder\Downloads\671720403_18569767711059240_4325400891504690536_n.jpg"
out_dir = r"C:\Users\feder\OneDrive\Escritorio\Album\public\stickers\originales"
os.makedirs(out_dir, exist_ok=True)

img = Image.open(src)

# Coordenadas calibradas con deteccion de pixeles:
# Headers blancos en y=202 / y=510 / y=818
# Data bars rojos en y=440 / y=758 / y=1064
# Nameplates blancos terminan en y=484 / y=794 / y=1100
# Columnas: gap ~16px entre cada una

ROW_STARTS  = [202, 510, 818]
ROW_HEIGHTS = [282, 284, 282]
COL_STARTS  = [107, 328, 548, 769]
COL_W       = 205

NAMES = [
    "00-escudo",    "25-cortes",     "14-coronel",  "16-alvarez",
    "06-riquelme",  "20-prieto",     "10-lescano",  "24-fattori",
    "11-oroz",      "48-jainikoski", "27-molina",   "30-morales",
]

for i, name in enumerate(NAMES):
    r, c = divmod(i, 4)
    y0 = ROW_STARTS[r]
    h  = ROW_HEIGHTS[r]
    x0 = COL_STARTS[c]
    box = (x0, y0, x0 + COL_W, y0 + h)
    img.crop(box).save(os.path.join(out_dir, f"{name}.png"), "PNG")

# Limpiar test
test = os.path.join(out_dir, "test_cortes.png")
if os.path.exists(test):
    os.remove(test)

print("Listo. 12 figus guardadas en:", out_dir)
for name in NAMES:
    print(f"  {name}.png")
