"""Last step for Rama Pixel: close the holes that look like spaces, then embed the font.

At 14px the original spacing leaves 2 to 3 empty dots in front of the hook of sara aa and after letters such as mo ma,
so one word reads as two, and in the bold weight some letters touch (sara aa then ko kai, as in yak and mak).
This adds a kern feature: 1 dot before sara aa, never more than 2 dots between other letters, never less than 1.
Vowels and tone marks above or below are skipped over, so they do not break a pair.

  python3 kern.py IN_DIR OUT_DIR     both hold RamaPixel-{Regular,Bold}.ttf, OUT_DIR also holds font.css and gets .woff2"""
import base64, io, os, re, sys
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.pens.recordingPen import RecordingPen
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables as ot

FIRST = 'กขฃคฅฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรฤลฦวศษสหฬอฮะ'
THAI = FIRST + 'าะเแโใไๆฯ'        # sara am is not here: it is drawn as its circle, a mark, and sara aa
LATIN = ''.join(chr(c) for c in range(33, 127)) + '“”…→'
DOT = 100


def square(f):
    """say where the ink of each glyph starts. If the metrics disagree with the outline, some browsers move the letter and some do not"""
    n = 0
    for g in f.getGlyphOrder():
        s, (adv, lsb) = f['glyf'][g], f['hmtx'][g]
        if s.numberOfContours and lsb != s.xMin: f['hmtx'][g] = (adv, s.xMin); n += 1
    return n


def dots(f, g):
    """leftmost and rightmost dot of every row of a glyph, counted from its origin"""
    pen = RecordingPen(); f.getGlyphSet()[g].draw(pen); pts, edges = [], []
    for op, args in pen.value:
        if op == 'moveTo': pts = [args[0]]
        elif op == 'lineTo': pts.append(args[0])
        elif op == 'closePath': edges += [(p, q) for p, q in zip(pts, pts[1:] + pts[:1]) if p[1] != q[1]]
        else: raise ValueError('a pixel glyph should only have straight edges')
    rows = {}
    for r in range(-8, 24):
        m = (r + .5) * DOT; x = sorted(p[0] + (q[0] - p[0]) * (m - p[1]) / (q[1] - p[1]) for p, q in edges if min(p[1], q[1]) < m < max(p[1], q[1]))
        if x: rows[r] = (round(x[0] / DOT), round(x[-1] / DOT) - 1)
    return rows


def touching(f, letters):
    """pairs whose dots meet, corners included"""
    cmap, adv = f.getBestCmap(), f['hmtx']; gs = [cmap[ord(c)] for c in dict.fromkeys(letters) if ord(c) in cmap]; D = {g: dots(f, g) for g in gs}
    for a in gs:
        for b in gs:
            gap = [round(adv[a][0] / DOT) + D[b][r + d][0] - x[1] - 1 for r, x in D[a].items() for d in (-1, 0, 1) if r + d in D[b]]
            if gap and min(gap) < 1: yield a, b, 1 - min(gap)


def rules(f):
    cmap, adv, shape = f.getBestCmap(), f['hmtx'], f['glyf']
    cons = [cmap[ord(c)] for c in FIRST if ord(c) in cmap]
    after = cons + [cmap[ord(c)] for c in 'เแโใไ']
    cons += [g for g in f.getGlyphOrder() if any(g.startswith(c + '.') for c in cons)]
    aa = cmap[ord('า')]
    right = lambda g: round((adv[g][0] - shape[g].xMax) / DOT)
    left = lambda g: round(shape[g].xMin / DOT)
    for a in cons:
        for b, most in [(aa, 1)] + [(b, 2) for b in after]:
            k = right(a) + left(b) - most
            if k > 0:
                yield f'pos {a} {b} -{k * DOT};'
    for letters in (THAI + '0123456789', LATIN):
        for a, b, k in touching(f, letters): yield f'pos {a} {b} {k * DOT};'


def add(f):
    """feaLib replaces a whole GPOS table, which would drop the Thai mark positions, so build it aside and move the lookup over"""
    fea = 'languagesystem DFLT dflt;\nfeature kern { lookupflag IgnoreMarks;\n' + '\n'.join(rules(f)) + '\n} kern;'
    buf = io.BytesIO(); f.save(buf); buf.seek(0); side = TTFont(buf)
    addOpenTypeFeaturesFromString(side, fea, tables=['GPOS'])
    g, new = f['GPOS'].table, side['GPOS'].table.LookupList.Lookup
    at = len(g.LookupList.Lookup); g.LookupList.Lookup += new; g.LookupList.LookupCount = len(g.LookupList.Lookup)
    rec = ot.FeatureRecord(); rec.FeatureTag = 'kern'; rec.Feature = ot.Feature(); rec.Feature.FeatureParams = None
    rec.Feature.LookupListIndex = list(range(at, at + len(new))); rec.Feature.LookupCount = len(new)
    g.FeatureList.FeatureRecord.insert(0, rec); g.FeatureList.FeatureCount += 1     # tags stay in order: kern, mark, mkmk
    for s in g.ScriptList.ScriptRecord:
        for ls in [s.Script.DefaultLangSys] + [x.LangSys for x in s.Script.LangSysRecord]:
            if ls is None: continue
            ls.FeatureIndex = [0] + [i + 1 for i in ls.FeatureIndex]; ls.FeatureCount = len(ls.FeatureIndex)
            if ls.ReqFeatureIndex != 0xFFFF: ls.ReqFeatureIndex += 1


if __name__ == '__main__':
    src, out = sys.argv[1:3]
    css = open(os.path.join(out, 'font.css'), encoding='utf8').read()
    for weight, name in ((400, 'Regular'), (700, 'Bold')):
        f = TTFont(os.path.join(src, f'RamaPixel-{name}.ttf'))
        assert 'kern' not in [r.FeatureTag for r in f['GPOS'].table.FeatureList.FeatureRecord], 'already kerned'
        print(name, 'letters put back in place:', square(f)); add(f); f.save(os.path.join(out, f'RamaPixel-{name}.ttf')); f.flavor = 'woff2'; w = os.path.join(out, f'RamaPixel-{name}.woff2'); f.save(w)
        b = base64.b64encode(open(w, 'rb').read()).decode()
        css, n = re.subn(rf'(font-weight:{weight};[^}}]*?base64,)[A-Za-z0-9+/=]+', lambda m: m[1] + b, css); assert n == 1
    open(os.path.join(out, 'font.css'), 'w', encoding='utf8').write(css)
