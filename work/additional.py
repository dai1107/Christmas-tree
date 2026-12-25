from playwright.sync_api import expect
ev=page.evaluate
click=page.click
page.set_default_timeout(5200)
def ok(cond,which):
    print('PASS' if cond else 'FAIL',which)
    assert cond, which
def save(btn,path):
    with page.expect_download() as dl: click(btn)
    dl.value.save_as(here/path)
def open_saved(path):
    page.goto((here/path).as_uri());page.wait_for_function('document.body.classList.contains("ready")');page.wait_for_timeout(450)
page.wait_for_timeout(380)
# Opening template prepopulated with selected pictures and preserving unpicked originals only off-card.
page.set_input_files('#file',[here/'mini.jpg',here/'snow.png'])
page.wait_for_selector('#goBatch')
click('#close')
click('#save');shot('savemenu')
click('#template');click('#presetAll')
click('#presetGrid button:nth-child(1)');click('#presetGrid button:nth-child(6)')
shot('template')
save('#savePreset','template.html')
ok((here/'template.html').read_text(encoding='utf-8').count('data:image/jpeg;base64,')==1,'template export only explicitly chosen photos')
open_saved('template.html')
ok(ev("!viewing&&library.size===2&&state.items.length===6&&state.items.every(p=>library.has(p.photo))"),'template seeds, editor state')
click('#clear');click('#yes')
page.set_input_files('#file',here/'atlas.png');page.wait_for_function('library.size===3&&!importing')
click('#add');ok(ev('state.items.length===1&&state.items[0].photo===targetPhoto'),'template uploads')
click('#reset');click('#yes')
ok(ev("state.items.length===6&&state.items.every(p=>library.has(p.photo))"),'template reset')
click('#save');save('#web','cardfromtemplate.html');open_saved('cardfromtemplate.html')
ok(ev('viewing&&library.size===7'),'card created from template')
for q in [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18]:
    ok(ev('q=>arrange(["s0","s1"],q,0,0).length===q',q),'item count '+str(q))
# Physical touch emulation
p2=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=2)
p2.on('pageerror',lambda err:print('ERROR touch',err))
p2.goto(next((here.parent/'outputs').glob('*.html')).as_uri())
p2.wait_for_function('document.body.classList.contains("ready")')
def first():
    return p2.evaluate('()=>{let p=hitBoxes.get(state.items[0].id);return [vp.cx+p.x*vp.s,vp.y+p.y*vp.s]}')
p2.wait_for_timeout(700)
sess=p2.context.new_cdp_session(p2)
x,y=first()
prev=p2.evaluate('state.items[0].x')
sess.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[dict(x=x,y=y)]})
for j in range(1,6):
    sess.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[dict(x=x+j*4,y=y+j*7)]})
sess.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
p2.wait_for_timeout(150)
ok(p2.evaluate('state.items[0].x')>prev+20,'touchscreen drag')
p2.touchscreen.tap(*first())
p2.wait_for_timeout(350)
ok(p2.evaluate("!!chosen()"),'touchscreen tap selects photo')
p2.tap('#motions button:nth-child(2)')
ok(p2.evaluate('chosen().mode===1'),'mobile mode change')
p2.tap('#finish')
p2.wait_for_timeout(600)
p2.tap('#batch')
p2.tap('#same')
p2.tap('#goBatch')
p2.wait_for_timeout(500)
ok(p2.evaluate("new Set(state.items.map(p=>p.photo)).size===1"),'mobile batch')
p2.close()

