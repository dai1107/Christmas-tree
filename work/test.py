from pathlib import Path
import sys,os
here=Path(__file__).resolve().parent
os.environ['TMP']=os.environ['TEMP']=str(here)
from playwright.sync_api import sync_playwright
from time import perf_counter
def main():
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=r'C:\Users\dell\AppData\Local\Google\Chrome\Application\chrome.exe',headless=True)
        page=b.new_page(viewport={'width':1440,'height':900},accept_downloads=True)
        page.on('console', lambda msg: print(msg.type,msg.text[:180]))
        page.on('pageerror', lambda msg: print('ERROR',msg))
        def shot(name,width=1440,height=900,delay=430):
            page.set_viewport_size(dict(width=width,height=height))
            page.wait_for_timeout(delay)
            page.screenshot(path=here/(name+'.jpg'),quality=94)
        start=perf_counter()
        if 'tree' in sys.argv:
            (here/'src'/'test.html').write_text("""<style>body{margin:0;background:#030e24 url('assets/snow.webp') center/100% 100% no-repeat}canvas{display:block;margin:auto; height:100vh;}</style>
            <script src='scene.js'></script><body><script>const img=new Image;img.onload=()=>{let t=performance.now();const card=treeArt(img);document.body.append(card);console.log(performance.now()-t)};img.src='assets/gifts.webp';</script></body>""",encoding='utf8')
            page.goto((here/'src'/'test.html').as_uri())
            shot('tree',1550,1000,200)
        else:
            page.goto(next((here.parent/'outputs').glob('*.html')).as_uri())
            page.wait_for_function("document.body.classList.contains('ready')",timeout=12000)
            print('ready time',perf_counter()-start)
            if len(sys.argv)>1: exec((here/(sys.argv[1]+'.py')).read_text('utf-8'),{**globals(),**locals()})
            else:
                shot('desktop')
                shot('small',1280,720)
                shot('mobile',390,844)
        b.close()
if __name__=='__main__':main()
