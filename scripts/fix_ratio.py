import sys
from PIL import Image
import numpy as np

src = sys.argv[1]
dst = sys.argv[2]

img = Image.open(src).convert("RGB")
arr = np.array(img)

# Detectar bounding box del contenido (recortar padding blanco)
mask = ~((arr[:,:,0] > 245) & (arr[:,:,1] > 245) & (arr[:,:,2] > 245))
rows = np.any(mask, axis=1)
cols = np.any(mask, axis=0)
y0, y1 = int(np.where(rows)[0][0]), int(np.where(rows)[0][-1])
x0, x1 = int(np.where(cols)[0][0]), int(np.where(cols)[0][-1])
print(f"Bounds: x={x0}-{x1}, y={y0}-{y1} -> {x1-x0}x{y1-y0} ratio={round((x1-x0)/(y1-y0),4)}")

cropped = img.crop((x0, y0, x1+1, y1+1))

# Redimensionar al ratio correcto (referencia: Gimenez Rojas 0.7267)
target_h = y1 - y0
target_w = round(target_h * 0.7267)
resized = cropped.resize((target_w, target_h), Image.LANCZOS)
print(f"Final: {resized.size} ratio={round(resized.size[0]/resized.size[1],4)}")
resized.save(dst, "PNG")
print(f"Guardada: {dst}")
