"""Rama Pixel: a Thai + Latin pixel font derived from Chakra Petch (OFL).
Rasterises each glyph at 14px with mono hinting, retraces it as pixel-aligned outlines, and keeps the
original GSUB/GPOS so Thai vowels and tone marks still stack correctly in any browser."""
import sys
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.ttLib.scaleUpem import scale_upem
from fontTools.pens.ttGlyphPen import TTGlyphPen
import freetype
PX=14; U=100
def trace(bits,w,h):
    f=lambda x,y:0<=x<w and 0<=y<h and bits[y][x]
    nxt={}
    for y in range(h):
        for x in range(w):
            if not f(x,y): continue
            if not f(x,y-1): nxt.setdefault((x,y),[]).append((x+1,y))
            if not f(x+1,y): nxt.setdefault((x+1,y),[]).append((x+1,y+1))
            if not f(x,y+1): nxt.setdefault((x+1,y+1),[]).append((x,y+1))
            if not f(x-1,y): nxt.setdefault((x,y+1),[]).append((x,y))
    loops=[]
    while nxt:
        s=next(iter(nxt)); p=s; prev=None; loop=[]
        while True:
            opts=nxt[p]
            if len(opts)>1 and prev:   # diagonal touch: turn right so the two squares stay separate
                dx,dy=p[0]-prev[0],p[1]-prev[1]; r=(p[0]-dy,p[1]+dx); q=r if r in opts else opts[0]
            else: q=opts[0]
            opts.remove(q)
            if not opts: del nxt[p]
            loop.append(p); prev,p=p,q
            if p==s: break
        out=[]
        for i,c in enumerate(loop):
            a,b=loop[i-1],loop[(i+1)%len(loop)]
            if (c[0]-a[0])*(b[1]-c[1])!=(c[1]-a[1])*(b[0]-c[0]): out.append(c)
        loops.append(out)
    return loops
def build(src,dst,family,style,fixes={}):
    uni=list(range(0x20,0x7f))+list(range(0xe01,0xe3b))+list(range(0xe3f,0xe5c))+[0xb0,0xb1,0xb7,0xd7,0x2013,0x2014,0x2018,0x2019,0x201c,0x201d,0x2022,0x2026,0x2190,0x2191,0x2192,0x2193,0x200b,0xb5]
    o=subset.Options(); o.layout_features=['ccmp','mark','mkmk','locl','liga']; o.hinting=False; o.notdef_outline=True; o.glyph_names=True; o.name_IDs=['*']
    t=TTFont(src); s=subset.Subsetter(o); s.populate(unicodes=uni); s.subset(t)
    face=freetype.Face(src); face.set_pixel_sizes(0,PX)
    ref=TTFont(src).getGlyphOrder(); scale_upem(t,PX*U)
    glyf,hmtx=t['glyf'],t['hmtx']; n=0; cmap=t.getBestCmap(); roomy={cmap[u] for u in range(0x21,0x7f)}
    for g in t.getGlyphOrder():
        face.load_glyph(ref.index(g),freetype.FT_LOAD_RENDER|freetype.FT_LOAD_TARGET_MONO)
        b=face.glyph.bitmap; L,T=face.glyph.bitmap_left,face.glyph.bitmap_top
        bits=[[(b.buffer[y*b.pitch+(x>>3)]>>(7-(x&7)))&1 for x in range(b.width)] for y in range(b.rows)]
        if g in fixes: bits,L,T=fixes[g](bits,L,T)
        if g==cmap[0x2f]: L+=1
        pen=TTGlyphPen(None)
        for loop in trace(bits,len(bits[0]) if bits else 0,len(bits)):
            pts=[((x+L)*U,(T-y)*U) for x,y in loop]
            pen.moveTo(pts[0]); [pen.lineTo(p) for p in pts[1:]]; pen.closePath(); n+=1
        glyf[g]=pen.glyph(); adv=hmtx[g][0]
        adv=0 if adv==0 else max(1,round(adv/U))
        if g in roomy: adv=max(adv,L+(len(bits[0]) if bits else 0)+1)   # rounding can glue Latin letters and digits together ("1/5" read as "V5")
        hmtx[g]=(adv*U, min((p[0] for p in glyf[g].getCoordinates(glyf)[0]),default=L*U))   # where the ink starts, not where the bitmap does: some bitmaps begin with an empty column
    rnd=lambda v:int(round(v/U))*U
    for lk in t['GPOS'].table.LookupList.Lookup:
        for st in lk.SubTable:
            if hasattr(st,'ExtSubTable'): st=st.ExtSubTable
            for arr,rec,an in (('BaseArray','BaseRecord','BaseAnchor'),('Mark2Array','Mark2Record','Mark2Anchor')):
                if hasattr(st,arr):
                    for r in getattr(getattr(st,arr),rec):
                        for a in getattr(r,an):
                            if a: a.XCoordinate,a.YCoordinate=rnd(a.XCoordinate),rnd(a.YCoordinate)
            for m in ('MarkArray','Mark1Array'):
                if hasattr(st,m):
                    for r in getattr(st,m).MarkRecord: a=r.MarkAnchor; a.XCoordinate,a.YCoordinate=rnd(a.XCoordinate),rnd(a.YCoordinate)
    for r in t['name'].names:
        v={1:family,2:style,3:f'{family} {style} 1.0',4:f'{family} {style}',6:f'{family.replace(" ","")}-{style}',16:family,17:style}.get(r.nameID)
        if v: r.string=v
        if r.nameID==5: r.string='Version 1.0; derived from Chakra Petch'
        if r.nameID in(7,): r.string=''
    hh,os2=t['hhea'],t['OS/2']; hh.ascent,hh.descent,hh.lineGap=15*U,-6*U,0; os2.sTypoAscender,os2.sTypoDescender,os2.sTypoLineGap=15*U,-6*U,0; os2.usWinAscent,os2.usWinDescent=15*U,6*U
    t['head'].lowestRecPPEM=PX
    t.save(dst+'.ttf'); t.flavor='woff2'; t.save(dst+'.woff2'); print(dst,len(t.getGlyphOrder()),'glyphs',n,'contours')
# python3 make_font.py FOLDER   (the folder holds ChakraPetch-Medium.ttf and ChakraPetch-SemiBold.ttf from Google Fonts)
if __name__=='__main__':
    import os,base64
    out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/arcade/fonts/'); src=sys.argv[1]
    build(os.path.join(src,'ChakraPetch-Medium.ttf'),out+'RamaPixel-Regular','Rama Pixel','Regular'); build(os.path.join(src,'ChakraPetch-SemiBold.ttf'),out+'RamaPixel-Bold','Rama Pixel','Bold')
    # embedded, so the page also works when it is opened straight from disk
    head=open(out+'font.css').read().split('@font-face')[0]
    b=lambda n:base64.b64encode(open(out+f'RamaPixel-{n}.woff2','rb').read()).decode()
    open(out+'font.css','w').write(head+''.join(f"@font-face{{font-family:'Rama Pixel';font-weight:{w};font-display:block;src:url(data:font/woff2;base64,{b(n)}) format('woff2')}}\n" for n,w in (('Regular',400),('Bold',700))))
