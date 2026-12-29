"""Local Chromium test with synthetic public source data. No actual cloud calls."""
import tempfile,shutil,threading,http.server,functools,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp)/'Study-Tracker';root.mkdir();shutil.copytree(ROOT/'hub',root/'hub');shutil.copy(ROOT/'study-hub-sw.js',root/'study-hub-sw.js')
    # Render actual daily card markup and style.
    intel=root/'latest/intelligence';intel.mkdir(parents=True)
    for name in ('daily-ui.js','intelligence.css'):
        shutil.copy(ROOT/'latest/intelligence'/name,intel/name)
    (intel/'index.html').write_text("""<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="intelligence.css"></head><body><main id="content"></main><script>
    const esc=x=>String(x),ext=(url,label)=>'<a href="'+url+'">'+label+'</a>',saveBtn=id=>'<button>Bookmark</button>';
    </script><script src="daily-ui.js"></script><script>
    const item=(title,excerpt,id)=>({title,excerpt,id,url:'https://example.org/'+id,source:'Test source',date:'2026-12-29'});
    daily={date:'2026-12-29',market:[item('Market example','Actual market excerpt.','market')],cases:[item('Customer example','Actual customer excerpt.','case')],technology:[item('Technology example','Actual technology excerpt.','tech')]};document.querySelector('main').innerHTML=dailyHome();
    </script><script src="../../hub/mentor.js" defer></script></body></html>""")
    (intel/'presales.html').write_text("""<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main><article><h3>RFx reseller opportunity</h3><div class="meta">Test customer</div><p>Actual RFx requirements.</p><div class="links"><a href="https://example.org/rfx">Official notice</a></div></article></main><script src="../../hub/mentor.js?edition=resize-2" defer></script></body></html>""")
    data=root/'latest/data';data.mkdir(parents=True)
    (data/'daily.json').write_text(json.dumps({'updated':'test edition','market':[{'title':'BGP deployment','excerpt':'BGP exchanges routing reachability.','url':'https://example.org/bgp'}]}))
    handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory=tmp)
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        browser=p.chromium.launch(args=['--no-sandbox'],executable_path=os.environ.get('PLAYWRIGHT_CHROMIUM_EXECUTABLE'))
        for width,height in [(1920,1080),(1280,800),(390,844),(768,1024)]:
            page=browser.new_page(viewport={'width':width,'height':height})
            page.goto(f'http://127.0.0.1:{server.server_port}/Study-Tracker/hub/')
            page.get_by_text('Latest collection: test edition').wait_for()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.get_by_role('button',name='Open mentor',exact=False).first.click()
            page.get_by_role('dialog').wait_for()
            dialog=page.get_by_role('dialog')
            size=page.get_by_role('combobox',name='Mentor window size')
            assert size.input_value()=='wide'
            assert dialog.evaluate('(e)=>e.getBoundingClientRect().width') >= min(width-45,1000)
            page.get_by_role('button',name='Maximize mentor',exact=True).click()
            assert size.input_value()=='maximized'
            assert dialog.evaluate('(e)=>e.getBoundingClientRect().width')>=width-18
            page.get_by_role('button',name='Restore mentor size',exact=True).click()
            assert size.input_value()=='wide'
            size.select_option('compact')
            if width>640:assert dialog.evaluate('(e)=>e.getBoundingClientRect().width')<=501
            size.select_option('maximized')
            page.get_by_role('button',name='Close mentor').click()
            page.get_by_role('button',name='Open mentor',exact=False).first.click()
            assert size.input_value()=='maximized'
            size.select_option('wide')
            page.get_by_role('textbox',name='Question',exact=True).fill('What is BGP?')
            page.get_by_role('button',name='Ask',exact=True).click()
            page.get_by_text('Reference search • not generative AI').wait_for()
            assert page.get_by_text('Border Gateway Protocol',exact=False).count()>0
            assert page.get_by_role('dialog').evaluate('(e)=>e.scrollWidth<=e.clientWidth')
            page.get_by_role('button',name='Mentor settings').click()
            page.get_by_text('AI engine',exact=True).wait_for()
            page.get_by_role('button',name='Back to mentor').click()
            page.get_by_role('button',name='Close mentor').click()
            page.get_by_role('dialog').wait_for(state='hidden')
            page.goto(f'http://127.0.0.1:{server.server_port}/Study-Tracker/latest/intelligence/')
            cards=page.locator('.daily-item')
            assert cards.count()==3
            for i,excerpt in enumerate(['Actual market excerpt.','Actual customer excerpt.','Actual technology excerpt.']):
                card=cards.nth(i)
                btn=card.locator('.actions').get_by_role('button',name='Ask mentor',exact=True)
                btn.wait_for()
                assert btn.evaluate('(e)=>e.getBoundingClientRect().width>75 && e.getBoundingClientRect().height<55')
                assert btn.evaluate('(e)=>{const b=e.getBoundingClientRect(),p=e.closest(".daily-item").getBoundingClientRect();return b.left>=p.left+26 && b.right<=p.right+1}')
                btn.click()
                assert excerpt in page.get_by_role('textbox',name='Context to explain').input_value()
                page.get_by_role('button',name='Close mentor').click()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.goto(f'http://127.0.0.1:{server.server_port}/Study-Tracker/latest/intelligence/presales.html')
            page.locator('.links').get_by_role('button',name='Ask mentor',exact=True).click()
            size=page.get_by_role('combobox',name='Mentor window size')
            assert 'Actual RFx requirements.' in page.get_by_role('textbox',name='Context to explain').input_value()
            size.select_option('maximized')
            assert page.get_by_role('dialog').evaluate('(e)=>e.getBoundingClientRect().width')>=width-18
            size.select_option('compact')
            if width>640:
                grip=page.get_by_role('button',name='Resize mentor window with arrow keys')
                w=page.get_by_role('dialog').evaluate('(e)=>e.getBoundingClientRect().width')
                grip.press('ArrowRight')
                assert size.input_value()=='custom'
                assert page.get_by_role('dialog').evaluate('(e)=>e.getBoundingClientRect().width')>w
                page.reload()
                page.locator('.links').get_by_role('button',name='Ask mentor',exact=True).click()
                assert page.get_by_role('combobox',name='Mentor window size').input_value()=='custom'
            page.close()
        browser.close()
    server.shutdown()
print('Desktop, mobile and tablet responsive Mentor/browser reference path passed')
