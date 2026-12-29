"""Learning workflows through the actual tracker UI; synthetic records only."""
import functools,http.server,pathlib,threading,os
from playwright.sync_api import sync_playwright,expect
ROOT=pathlib.Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}'
try:
 with sync_playwright() as p:
    executable=os.getenv('CHROMIUM_EXECUTABLE_PATH')
    browser=p.chromium.launch(headless=True,args=['--no-sandbox'],**({'executable_path':executable} if executable else {}))
    ctx=browser.new_context(viewport={'width':1440,'height':1000},service_workers='block')
    ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
    for slug,n,count in [('programming',12,10),('ai-ml',14,13),('quantum',12,13)]:
        page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url+'/'+slug+'/')
        expect(page.locator('h1')).to_have_text('Study performance')
        expect(page.locator('.fd-start')).to_be_visible()
        page.locator('nav [data-go="architect"]').click()
        expect(page.locator('[data-f-module]')).to_have_count(n)
        first=page.evaluate('F_TRACK.modules[0].id')
        form=page.locator('#fd-review')
        for check in form.locator('input[type=checkbox]').all(): check.check()
        form.locator('button[type=submit]').click()
        expect(page.locator('#fd-error')).not_to_be_empty()
        form.locator('textarea').fill('Verified checkpoint using synthetic test data')
        form.locator('button[type=submit]').click()
        page.reload()
        assert page.evaluate('fStats().done')==1
        page.locator('#fd-module-select').select_option(first)
        expect(page.locator('#fd-review [name=understand]')).to_be_checked()
        page.locator('#fd-resources').click()
        expect(page.locator('#fd-topic')).to_have_value(first)
        expect(page.locator('.fd-resource').first).to_be_visible()
        page.locator('[data-f-review]').first.click()
        form=page.locator('#fd-review')
        for check in form.locator('input[type=checkbox]').all(): check.check()
        form.locator('textarea').fill('Reviewed selected lesson and validated an example')
        form.locator('button[type=submit]').click()
        assert page.evaluate('fStats().reviewed')==1
        page.locator('nav [data-go="catalog"]').click()
        page.locator('#fd-reset').click()
        expect(page.locator('.fd-resource')).to_have_count(count)
        page.locator('nav [data-go="competency"]').click()
        form=page.locator('#fd-skill-form')
        form.locator('select').first.select_option('3')
        form.locator('button[type=submit]').click()
        expect(page.locator('#fd-skill-error')).not_to_be_empty()
        form.locator('textarea').first.fill('Demonstrated independent test and explanation')
        form.locator('button[type=submit]').click()
        assert page.evaluate('fStats().proficient')==1
        page.locator('nav [data-go="projects"]').click()
        expect(page.locator('#fd-project option')).to_have_count(4)
        form=page.locator('#fd-review')
        for check in form.locator('input[type=checkbox]').all(): check.check()
        form.locator('textarea').fill('Synthetic project design, prototype, tests and review')
        form.locator('button[type=submit]').click()
        assert page.evaluate('fStats().projects')==1
        page.locator('nav [data-go="comparison"]').click()
        expect(page.locator('h1')).to_have_text('Technology & tool comparison')
        page.set_viewport_size({'width':390,'height':844})
        for v in ['comparison','overview','focus','catalog','competency','architect','projects']:
            page.goto(url+'/'+slug+'/#'+v)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),slug+' '+v+' overflow'
        assert page.evaluate('fStats().done===1 && fStats().reviewed===1 && fStats().projects===1')
        assert page.evaluate('allItems().every(i=>status(i)==="idle")')
        assert not errors,errors
        page.close()
    browser.close()
 print('PASS: 3 learning portals, evidence gates, topic mapping, progress persistence, independent item logs, projects, comparison, mobile.')
finally: server.shutdown()
