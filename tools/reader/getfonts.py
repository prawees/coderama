"""Step 1. Handwriting fonts (OFL or Apache) from the google/fonts repository. The HELD ones are never trained on, only tested on."""
import concurrent.futures as cf, urllib.request, os, re
TRAIN="caveat patrickhand indieflower shadowsintolight gloriahallelujah kalam handlee nanumpenscript reeniebeanie coveredbyyourgrace justanotherhand nothingyoucoulddo cedarvillecursive labelleaurore dekko comingsoon architectsdaughter sueellenfrancisco waitingforthesunrise overtherainbow gaegu mali itim sriracha pangolin neucha shortstack delius annieuseyourtelescope giveyouglory zeyada lovedbytheking dawningofanewday caveatbrush amaticsc badscript marckscript courgette gochihand kristi longcang mansalva merienda mynerve nanumbrushscript ruthie sedgwickave schoolbell vibur walterturncoat edunswactfoundation patrickhandsc grandhotel norican damion playpensans yuseimagic hachimarupop yomogi kleeone".split()
HELD="homemadeapple rocksalt thegirlnextdoor justmeagaindownhere swankyandmoomoo sofia bilbo leaguescript craftygirls mrssaintdelafield licorice gruppo".lower().split()
def one(a):
    slug,split=a
    if os.path.exists(f'fonts/{split}/{slug}.ttf'): return slug,'ok'
    for lic in ('ofl','apache'):
        try:
            m=urllib.request.urlopen(f'https://raw.githubusercontent.com/google/fonts/main/{lic}/{slug}/METADATA.pb',timeout=20).read().decode()
        except Exception: continue
        f=re.findall(r'filename: "([^"]+)"',m)
        if not f: return slug,'nofile'
        pick=[x for x in f if 'Regular' in x or '[' in x][:1] or f[:1]
        try:
            d=urllib.request.urlopen(f'https://raw.githubusercontent.com/google/fonts/main/{lic}/{slug}/'+urllib.request.quote(pick[0]),timeout=60).read()
        except Exception as e: return slug,'dl '+str(e)[:40]
        if len(d)>9_000_000: return slug,'too big'
        os.makedirs(f'fonts/{split}',exist_ok=True); open(f'fonts/{split}/{slug}.ttf','wb').write(d); return slug,f'{len(d)//1024}KB {lic}'
    return slug,'missing'
with cf.ThreadPoolExecutor(12) as ex:
    for r in ex.map(one,[(s,'train') for s in TRAIN]+[(s,'held') for s in HELD]): print(*r,end=' | ')
print(); print(len(os.listdir('fonts/train')),'train',len(os.listdir('fonts/held')),'held out')
