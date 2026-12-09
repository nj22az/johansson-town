"""Printed matter for the lived-in workshop (calendar, notes, whiteboard, labels, posters).

Drawn with Pillow into one 2048 px atlas that workshop_lived_in.py maps onto its planes.
Every brand here is invented for Johansson World: Tanuki 16, Hoshizora SX, Gekko 8,
Minato Pocket and Ume Vision are not real products and imitate no real logo.
"""
import math, random
from PIL import Image, ImageDraw, ImageFont

FONT = '/usr/share/fonts/truetype/dejavu/'
def font(size, bold=False, mono=False, serif=False, italic=False):
    name = 'DejaVuSansMono' if mono else 'DejaVuSerif' if serif else 'DejaVuSans'
    if bold: name += '-Bold'
    elif italic: name += '-Oblique' if not serif else '-Italic'
    try:
        return ImageFont.truetype(FONT + name + '.ttf', size)
    except OSError:
        return ImageFont.truetype(FONT + 'DejaVuSans.ttf', size)

SIZE = 2048
_rng = random.Random(1997)

class Atlas:
    def __init__(self):
        self.img = Image.new('RGBA', (SIZE, SIZE), (200, 200, 200, 255))
        self.rects = {}
        self.x = self.y = 4
        self.row = 0

    def region(self, name, w, h):
        if self.x + w > SIZE - 4:
            self.x = 4; self.y += self.row + 6; self.row = 0
        assert self.y + h <= SIZE, 'atlas full at ' + name
        r = (self.x, self.y, w, h)
        self.rects[name] = r
        self.x += w + 6; self.row = max(self.row, h)
        sub = Image.new('RGBA', (w, h), (255, 255, 255, 255))
        return sub, ImageDraw.Draw(sub)

    def put(self, name, sub):
        x, y, w, h = self.rects[name]
        self.img.paste(sub, (x, y))

    def uv(self, name):
        """(u0, v0, u1, v1) in Blender UV space (v up)."""
        x, y, w, h = self.rects[name]
        # half-texel inset avoids bleeding from neighbours at mip levels
        return ((x + 1) / SIZE, 1 - (y + h - 1) / SIZE, (x + w - 1) / SIZE, 1 - (y + 1) / SIZE)


def scribble_text(d, xy, s, size, fill, angle=0, img=None):
    """Handwriting stand-in: oblique sans with a little jitter per word."""
    f = font(size, italic=True)
    x, y = xy
    for word in s.split(' '):
        dy = _rng.uniform(-1.5, 1.5)
        d.text((x, y + dy), word, font=f, fill=fill)
        x += d.textlength(word + ' ', font=f)


def paper_grain(sub, amount=10):
    px = sub.load()
    w, h = sub.size
    for _ in range(w * h // 9):
        x, y = _rng.randrange(w), _rng.randrange(h)
        r, g, b, a = px[x, y]
        k = _rng.randint(-amount, amount)
        px[x, y] = (max(0, min(255, r + k)), max(0, min(255, g + k)), max(0, min(255, b + k)), a)


def build(path):
    A = Atlas()

    # --- calendar -------------------------------------------------------------------------
    s, d = A.region('calendar', 400, 580)
    d.rectangle((0, 0, 400, 580), fill=(246, 243, 234))
    # picture: the Chisum at sea, low sun
    for yy in range(0, 250):
        t = yy / 250
        d.line((0, yy, 400, yy), fill=(int(242 - 60 * t), int(196 - 40 * t), int(140 + 40 * t)))
    for yy in range(150, 250):
        t = (yy - 150) / 100
        d.line((0, yy, 400, yy), fill=(int(60 + 20 * t), int(104 + 10 * t), int(140 - 10 * t)))
    d.ellipse((265, 70, 335, 140), fill=(255, 224, 170))
    d.polygon([(70, 150), (300, 150), (285, 172), (88, 172)], fill=(40, 52, 66))
    d.rectangle((120, 118, 250, 150), fill=(236, 236, 228))
    d.rectangle((150, 100, 215, 118), fill=(236, 236, 228))
    d.rectangle((190, 78, 204, 100), fill=(178, 52, 40))
    for wx in range(128, 245, 14):
        d.rectangle((wx, 126, wx + 7, 132), fill=(60, 80, 100))
    d.text((200, 262), 'MINATO HARBOUR TRADERS', font=font(17, bold=True), fill=(60, 70, 80), anchor='mm')
    d.text((200, 300), 'DECEMBER', font=font(44, serif=True, bold=True), fill=(150, 36, 30), anchor='mm')
    days = ['M', 'T', 'O', 'T', 'F', 'L', 'S']  # Swedish week, Monday first
    for i, dd in enumerate(days):
        d.text((40 + i * 53, 340), dd, font=font(18, bold=True), fill=(170, 40, 30) if i == 6 else (70, 70, 70), anchor='mm')
    n = 1
    for row in range(5):
        for col in range(7):
            if row == 0 and col < 1:
                continue
            if n > 31:
                break
            cx, cy = 40 + col * 53, 372 + row * 38
            d.text((cx, cy), str(n), font=font(20), fill=(170, 40, 30) if col == 6 else (40, 40, 40), anchor='mm')
            if n < 9:
                d.line((cx - 14, cy + 12, cx + 14, cy - 12), fill=(30, 60, 140), width=2)
            if n in (12, 19):
                d.ellipse((cx - 18, cy - 16, cx + 18, cy + 16), outline=(200, 30, 30), width=3)
            n += 1
    scribble_text(d, (20, 548), 'Fujita 19:00', 16, (200, 30, 30))
    scribble_text(d, (190, 548), 'Chisum in dock 12th', 16, (30, 60, 140))
    paper_grain(s, 6)
    A.put('calendar', s)

    # --- sticky notes -----------------------------------------------------------------------
    notes = [((255, 236, 120), 'Buy flux + braid!'), ((255, 170, 190), 'Fujita radio - Friday'),
             ((150, 210, 255), 'Call port office 14:00'), ((255, 236, 120), 'Ferry PSU: waiting parts'),
             ((190, 240, 170), 'Tetsuo\'s tea. Hands off.'), ((255, 200, 120), '50 Hz!! check first')]
    for i, (col, txt) in enumerate(notes):
        s, d = A.region('note%d' % i, 170, 170)
        d.rectangle((0, 0, 170, 170), fill=col)
        d.rectangle((0, 0, 170, 22), fill=tuple(max(0, c - 18) for c in col))
        words, lines, cur = txt.split(' '), [], ''
        for w in words:
            if len(cur + ' ' + w) > 12:
                lines.append(cur); cur = w
            else:
                cur = (cur + ' ' + w).strip()
        lines.append(cur)
        for j, ln in enumerate(lines):
            scribble_text(d, (12, 36 + j * 32), ln, 22, (30, 30, 60))
        paper_grain(s, 8)
        A.put('note%d' % i, s)

    # --- schematic ---------------------------------------------------------------------------
    s, d = A.region('schematic', 420, 300)
    d.rectangle((0, 0, 420, 300), fill=(236, 240, 246))
    for gx in range(0, 420, 20):
        d.line((gx, 0, gx, 300), fill=(214, 222, 236))
    for gy in range(0, 300, 20):
        d.line((0, gy, 420, gy), fill=(214, 222, 236))
    ink = (30, 50, 110)
    d.line((30, 80, 390, 80), fill=ink, width=3); d.line((30, 220, 390, 220), fill=ink, width=3)
    for x in (90, 190, 290):
        d.line((x, 80, x, 120), fill=ink, width=3)
        pts = [(x, 120)] + [(x + (10 if k % 2 else -10), 124 + k * 8) for k in range(8)] + [(x, 190)]
        d.line(pts, fill=ink, width=3); d.line((x, 190, x, 220), fill=ink, width=3)
    d.rectangle((330, 120, 380, 180), outline=ink, width=3)
    d.text((355, 150), 'U1', font=font(18, bold=True), fill=ink, anchor='mm')
    d.text((210, 30), 'TANUKI 16  VIDEO OUT', font=font(20, bold=True), fill=ink, anchor='mm')
    scribble_text(d, (20, 250), 'C47 dried out - swap 470uF', 18, (190, 30, 30))
    A.put('schematic', s)

    # --- photo of the ferry -------------------------------------------------------------------
    s, d = A.region('photo', 300, 230)
    d.rectangle((0, 0, 300, 230), fill=(250, 250, 248))
    for yy in range(12, 175):
        t = (yy - 12) / 163
        d.line((12, yy, 288, yy), fill=(int(120 + 80 * t), int(170 + 40 * t), int(220 - 20 * t)))
    d.rectangle((12, 130, 288, 175), fill=(50, 96, 130))
    d.polygon([(40, 132), (250, 132), (238, 152), (54, 152)], fill=(36, 44, 56))
    d.rectangle((80, 100, 210, 132), fill=(238, 238, 232))
    d.rectangle((150, 84, 166, 100), fill=(180, 50, 40))
    for k, c in enumerate([(230, 200, 170), (60, 60, 70)]):
        d.ellipse((40 + k * 26, 150, 60 + k * 26, 172), fill=c)
    scribble_text(d, (20, 190), 'Chin + Tetsuo, Chisum sea trial', 17, (50, 50, 60))
    A.put('photo', s)

    # --- postcard ----------------------------------------------------------------------------
    s, d = A.region('postcard', 300, 200)
    for yy in range(200):
        t = yy / 200
        d.line((0, yy, 300, yy), fill=(int(140 + 70 * t), int(190 + 30 * t), int(235 - 10 * t)))
    d.rectangle((0, 130, 300, 200), fill=(70, 120, 80))
    d.rectangle((60, 92, 150, 140), fill=(160, 40, 34)); d.polygon([(52, 94), (105, 58), (158, 94)], fill=(60, 50, 48))
    d.rectangle((92, 112, 112, 140), fill=(240, 236, 226)); d.rectangle((70, 104, 84, 118), fill=(240, 236, 226))
    d.text((150, 22), 'Hälsningar från Sverige', font=font(22, serif=True, bold=True), fill=(250, 250, 250), anchor='mm')
    A.put('postcard', s)

    # --- ramen menu --------------------------------------------------------------------------
    s, d = A.region('menu', 220, 320)
    d.rectangle((0, 0, 220, 320), fill=(250, 244, 226))
    d.rectangle((0, 0, 220, 60), fill=(170, 36, 30))
    d.text((110, 30), 'SATO RAMEN', font=font(26, bold=True), fill=(255, 240, 220), anchor='mm')
    for j, (a, b) in enumerate([('Shoyu', '780'), ('Miso', '820'), ('Shio', '780'), ('Gyoza x6', '400'), ('Beer', '500')]):
        d.text((18, 80 + j * 34), a, font=font(19), fill=(60, 40, 30))
        d.text((200, 80 + j * 34), b, font=font(19), fill=(60, 40, 30), anchor='ra')
    scribble_text(d, (16, 270), 'Fri = Tetsuo pays', 18, (30, 60, 140))
    paper_grain(s, 6)
    A.put('menu', s)

    # --- whiteboard --------------------------------------------------------------------------
    s, d = A.region('whiteboard', 820, 430)
    d.rectangle((0, 0, 820, 430), fill=(246, 248, 248))
    for _ in range(14):  # ghosts of wiped jobs
        x, y = _rng.randrange(40, 700), _rng.randrange(40, 380)
        d.line((x, y, x + _rng.randrange(60, 160), y + _rng.randrange(-6, 6)), fill=(226, 230, 232), width=6)
    scribble_text(d, (30, 18), 'JOBS', 46, (30, 50, 150))
    jobs = [('Tanuki 16 - no video, swap C47', True), ('Hoshizora SX - lid sensor', False),
            ('Minato Pocket - screen ribbon', False), ('Gekko 8 - Sato kids, pad 2 dead', False),
            ('Chisum radar PSU - waiting parts', False), ('Airport radio - service Thu', True)]
    for j, (job, done) in enumerate(jobs):
        y = 86 + j * 46
        scribble_text(d, (40, y), job, 28, (25, 25, 30))
        if done:
            d.line((30, y + 18, 600, y + 14), fill=(30, 140, 60), width=4)
    scribble_text(d, (380, 370), 'ORDER: 470uF, flux, T2A fuses', 22, (200, 30, 30))
    d.rectangle((0, 0, 819, 429), outline=(170, 176, 180), width=4)
    A.put('whiteboard', s)

    # --- safety poster -------------------------------------------------------------------------
    s, d = A.region('poster', 360, 520)
    d.rectangle((0, 0, 360, 520), fill=(250, 248, 240))
    d.rectangle((0, 0, 360, 96), fill=(250, 204, 20))
    d.text((180, 50), 'ELSÄKERHET', font=font(42, bold=True), fill=(20, 20, 20), anchor='mm')
    d.polygon([(180, 120), (270, 270), (90, 270)], fill=(250, 204, 20), outline=(20, 20, 20))
    d.line((180, 140, 180, 140), fill=(20, 20, 20))
    d.polygon([(190, 150), (160, 210), (184, 210), (168, 255), (206, 196), (182, 196), (200, 150)], fill=(20, 20, 20))
    rules = ['1  Bryt', '2  Lås och märk', '3  Kontrollera spänningslöshet', '4  Jorda och kortslut', '5  Skärma av']
    for j, r in enumerate(rules):
        d.text((24, 300 + j * 38), r, font=font(17, bold=j == 2), fill=(30, 30, 30))
    d.text((180, 500), 'Tänk först, jobba sen', font=font(16, italic=True), fill=(90, 90, 90), anchor='mm')
    paper_grain(s, 5)
    A.put('poster', s)

    # --- exit sign ---------------------------------------------------------------------------
    s, d = A.region('exit', 420, 150)
    d.rectangle((0, 0, 420, 150), fill=(20, 150, 70))
    d.rectangle((14, 14, 136, 136), fill=(240, 250, 240))
    d.rectangle((26, 26, 124, 124), fill=(20, 150, 70))
    g = (240, 250, 240)  # a running figure at a door, simple strokes
    d.ellipse((86, 34, 104, 52), fill=g)
    d.line((92, 54, 76, 88), fill=g, width=9); d.line((76, 88, 96, 116), fill=g, width=8)
    d.line((76, 88, 52, 104), fill=g, width=8); d.line((88, 64, 110, 76), fill=g, width=7); d.line((86, 62, 62, 70), fill=g, width=7)
    d.polygon([(170, 64), (250, 64), (250, 44), (300, 75), (250, 106), (250, 86), (170, 86)], fill=g)
    d.text((360, 75), 'UT', font=font(46, bold=True), fill=g, anchor='mm')
    A.put('exit', s)

    # --- console brand plates (all invented) ---------------------------------------------------
    def plate(name, w, h, bg, fg, text, sub=None, accent=None):
        s, d = A.region(name, w, h)
        d.rectangle((0, 0, w, h), fill=bg)
        if accent:
            d.rectangle((0, h - 10, w, h), fill=accent)
        d.text((w // 2, h // 2 - (8 if sub else 0)), text, font=font(int(h * .42), bold=True), fill=fg, anchor='mm')
        if sub:
            d.text((w // 2, h - 18), sub, font=font(int(h * .2)), fill=fg, anchor='mm')
        A.put(name, s)
    plate('lbl_tanuki', 300, 80, (40, 40, 44), (245, 150, 40), 'TANUKI 16', 'SIXTEEN-BIT', (245, 150, 40))
    plate('lbl_hoshi', 300, 80, (232, 226, 210), (40, 70, 150), 'HOSHIZORA SX', 'DISC SYSTEM')
    plate('lbl_gekko', 300, 80, (96, 104, 80), (236, 232, 210), 'GEKKO 8', 'HOME COMPUTER GAME')
    plate('lbl_pocket', 300, 64, (30, 120, 120), (240, 240, 230), 'MINATO POCKET')
    plate('lbl_ume', 260, 56, (214, 204, 180), (120, 40, 70), 'UME VISION')

    # --- CRT screen: colour bars with a boot line -----------------------------------------------
    s, d = A.region('crt', 320, 240)
    bars = [(235, 235, 235), (235, 235, 16), (16, 235, 235), (16, 235, 16), (235, 16, 235), (235, 16, 16), (16, 16, 235)]
    for i, c in enumerate(bars):
        d.rectangle((i * 46, 0, i * 46 + 46, 170), fill=c)
    d.rectangle((0, 170, 320, 240), fill=(14, 16, 30))
    d.text((160, 205), 'TANUKI 16  -  VIDEO OK', font=font(20, mono=True, bold=True), fill=(240, 240, 240), anchor='mm')
    for yy in range(0, 240, 3):  # scanlines
        d.line((0, yy, 320, yy), fill=(0, 0, 0, 40))
    A.put('crt', s)

    # --- cartridge labels ----------------------------------------------------------------------
    carts = [('FERRY PANIC', (40, 110, 180), (250, 220, 60)), ('STAR PORT II', (30, 26, 60), (120, 220, 255)),
             ('ONSEN QUEST', (180, 60, 50), (250, 240, 220)), ('HARBOUR HOP', (40, 140, 90), (250, 250, 240))]
    for i, (title, bg, fg) in enumerate(carts):
        s, d = A.region('cart%d' % i, 140, 110)
        d.rectangle((0, 0, 140, 110), fill=bg)
        for k in range(6):
            x, y = _rng.randrange(0, 140), _rng.randrange(30, 90)
            d.ellipse((x - 9, y - 9, x + 9, y + 9), fill=tuple(min(255, c + 40) for c in bg))
        d.rectangle((0, 0, 140, 26), fill=(30, 30, 34))
        d.text((70, 13), 'TANUKI 16', font=font(13, bold=True), fill=(245, 150, 40), anchor='mm')
        d.text((70, 92), title, font=font(16, bold=True), fill=fg, anchor='mm')
        A.put('cart%d' % i, s)

    # --- repair tags ----------------------------------------------------------------------------
    tags = [('Fujita', 'no picture'), ('Sato kids', 'pad 2 dead'), ('Nhung', "won't power"),
            ('Hana', 'audio hum'), ("Chin's own", 'do not sell!')]
    for i, (who, what) in enumerate(tags):
        s, d = A.region('tag%d' % i, 110, 170)
        d.rectangle((0, 0, 110, 170), fill=(214, 190, 140))
        d.ellipse((45, 10, 65, 30), fill=(250, 250, 250), outline=(150, 120, 80), width=3)
        scribble_text(d, (10, 50), who, 18, (30, 40, 90))
        scribble_text(d, (10, 86), what, 15, (150, 30, 30))
        d.text((55, 150), 'No. %03d' % (31 + i), font=font(13, mono=True), fill=(80, 60, 40), anchor='mm')
        paper_grain(s, 8)
        A.put('tag%d' % i, s)

    # --- clock face ------------------------------------------------------------------------------
    s, d = A.region('clock', 256, 256)
    d.rectangle((0, 0, 256, 256), fill=(30, 30, 30))
    d.ellipse((6, 6, 250, 250), fill=(250, 248, 240))
    for k in range(60):
        a = k / 60 * 2 * math.pi
        r0 = 104 if k % 5 else 94
        d.line((128 + r0 * math.sin(a), 128 - r0 * math.cos(a), 128 + 116 * math.sin(a), 128 - 116 * math.cos(a)),
               fill=(20, 20, 20), width=2 if k % 5 else 6)
    d.text((128, 170), 'NORRTID', font=font(13, bold=True), fill=(120, 30, 30), anchor='mm')
    A.put('clock', s)

    # --- pegboard ---------------------------------------------------------------------------------
    s, d = A.region('pegboard', 512, 300)
    d.rectangle((0, 0, 512, 300), fill=(176, 140, 96))
    for gx in range(10, 512, 20):
        for gy in range(10, 300, 20):
            d.ellipse((gx - 3, gy - 3, gx + 3, gy + 3), fill=(96, 72, 46))
    A.put('pegboard', s)

    # --- small labels -------------------------------------------------------------------------------
    plate('lbl_kaffe', 200, 80, (40, 70, 50), (240, 220, 160), 'KAFFE', 'MELLANROST')
    plate('lbl_tea', 200, 80, (200, 230, 200), (40, 90, 50), 'SENCHA', 'GREEN TEA')
    plate('lbl_parts', 200, 60, (250, 250, 250), (30, 30, 30), 'CAPS 470uF')

    A.img.convert('RGB').save(path)
    return A
