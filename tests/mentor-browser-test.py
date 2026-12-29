"""Local Chromium test with synthetic public source data. No actual cloud calls."""
import tempfile,shutil,threading,http.server,functools,json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp:
    root=Path(tmp)/'Study-Tracker';root.mkdir();shutil.copytree(ROOT/'hub',root/'hub');shutil.copy(ROOT/'study-hub-sw.js',root/'study-hub-sw.js')
    data=root/'latest/data';data.mkdir(parents=True)
    (data/'daily.json').write_text(json.dumps({'updated':'test edition','market':[{'title':'BGP deployment','excerpt':'BGP exchanges routing reachability.','url':'https://example.org/bgp'}]}))
    handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory=tmp)
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        browser=p.chromium.launch(args=['--no-sandbox'])
        for width,height in [(1280,800),(390,844),(768,1024)]:
            page=browser.new_page(viewport={'width':width,'height':height})
            page.goto(f'http://127.0.0.1:{server.server_port}/Study-Tracker/hub/')
            page.get_by_text('Latest collection: test edition').wait_for()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.get_by_role('button',name='Open mentor',exact=False).first.click()
            page.get_by_role('dialog').wait_for()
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
            page.close()
        browser.close()
    server.shutdown()
print('Desktop, mobile and tablet responsive Mentor/browser reference path passed')
