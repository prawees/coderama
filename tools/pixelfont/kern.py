"""Last step for Rama Pixel: close the holes that look like spaces, then embed the font.

At 14px the original spacing leaves 2 to 3 empty dots in front of the hook of sara aa and after letters such as mo ma,
so one word reads as two. This adds a kern feature: 1 dot before sara aa, never more than 2 dots between other letters.
Vowels and tone marks above or below are skipped over, so they do not break a pair.

  python3 kern.py IN_DIR OUT_DIR     both hold RamaPixel-{Regular,Bold}.ttf, OUT_DIR also holds font.css and gets .woff2"""
import base64, io, os, re, sys
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables as ot

FIRST = 'กขฃคฅฆงจฉชซฌญฎฏฐฑฒณดตถทธนบปผฝพฟภมยรฤลฦวศษสหฬอฮะ'
DOT = 100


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
        add(f); f.save(os.path.join(out, f'RamaPixel-{name}.ttf')); f.flavor = 'woff2'; w = os.path.join(out, f'RamaPixel-{name}.woff2'); f.save(w)
        b = base64.b64encode(open(w, 'rb').read()).decode()
        css, n = re.subn(rf'(font-weight:{weight};[^}}]*?base64,)[A-Za-z0-9+/=]+', lambda m: m[1] + b, css); assert n == 1
    open(os.path.join(out, 'font.css'), 'w', encoding='utf8').write(css)
