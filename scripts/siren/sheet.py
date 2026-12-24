import sys, cv2, numpy as np, math
# usage: sheet.py out.jpg cols width img...
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); ims = []
for f in sys.argv[4:]:
    im = cv2.imread(f, cv2.IMREAD_COLOR)
    if im is None: print('missing', f); continue
    h = int(im.shape[0] * w / im.shape[1]); ims.append(cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA))
H = max(i.shape[0] for i in ims); rows = math.ceil(len(ims) / cols)
sh = np.full((rows * (H + 8), cols * (w + 8), 3), 40, np.uint8)
for k, im in enumerate(ims):
    r, c = divmod(k, cols); sh[r * (H + 8) + 4:r * (H + 8) + 4 + im.shape[0], c * (w + 8) + 4:c * (w + 8) + 4 + w] = im
cv2.imwrite(out, sh, [cv2.IMWRITE_JPEG_QUALITY, 88]); print(out, sh.shape)
