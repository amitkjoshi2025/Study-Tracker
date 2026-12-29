"""Architecture learning workflows in Cloud and Security; isolated synthetic browser storage."""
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
    for slug,n,legacy in [('cloud',14,130),('security',16,223)]:
        page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url+'/'+slug+'/')
        expect(page.locator('h1')).to_have_text('Study performance')
        assert page.evaluate('SEED.items.length')==legacy
        assert page.evaluate('allItems().length')==legacy
        page.locator('nav [data-go="competency"]').click()
        expect(page.locator('#compDomain option')).to_have_count(n)
        form=page.locator('#compRatingForm');form.locator('select').first.select_option('3')
        form.locator('button[type=submit]').click()
        expect(page.locator('#compRatingError')).not_to_be_empty()
        form.locator('textarea').first.fill('Synthetic design evidence')
        form.locator('button[type=submit]').click()
        page.reload()
        expect(page.locator('#compRatingForm select').first).to_have_value('3')
        page.locator('#compFocus').click()
        expect(page.locator('h1')).to_have_text('Focused study guide')
        focus=page.locator('[data-domain-check]').first
        focus.check()
        expect(page.locator('[data-domain-check]').first).to_be_checked()
        page.reload()
        # A reload may reset the view filter; find the same persisted ID.
        assert page.evaluate("Object.keys(docs).some(k=>k.startsWith('meta_domain_focus_v1_')&&docs[k].done===true)")
        page.locator('nav [data-go="catalog"]').click()
        expect(page.locator('.dl-resource')).to_have_count(page.evaluate('DOMAIN_RESOURCES.length'))
        page.locator('#dlScope').select_option('neutral')
        expect(page.locator('.dl-resource')).to_have_count(page.evaluate('domainResourceStats().neutral'))
        page.locator('nav [data-go="architect"]').click()
        expect(page.locator('[data-domain-week]')).to_have_count(n)
        week=page.locator('#domainWeekForm');week.locator('[name=reviewed]').check();week.locator('button[type=submit]').click()
        expect(page.locator('#dlWeekError')).not_to_be_empty()
        week.locator('[name=evidence]').fill('Synthetic architecture artifact and acceptance test')
        week.locator('button[type=submit]').click()
        page.reload()
        expect(page.locator('#domainWeekForm [name=reviewed]')).to_be_checked()
        page.locator('#dlPractice').click()
        expect(page.locator('#compCase option')).to_have_count(8)
        page.locator('[data-comp-section="artifacts"]').click()
        expect(page.locator('#compArtifact option')).to_have_count(5)
        page.locator('nav [data-go="comparison"]').click()
        expect(page.locator('h1')).to_have_text('Technology & OEM comparison')
        page.set_viewport_size({'width':390,'height':844})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),slug+' comparison overflow'
        for v in ['overview','focus','competency','architect']:
            page.goto(url+'/'+slug+'/#'+v)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),slug+' '+v+' overflow'
        assert page.evaluate('allItems().length')==legacy
        assert not errors,errors
        page.close()
    browser.close()
 print('PASS: Cloud/Security dashboard, evidence gates, focused reviews, resource filters, roadmap persistence, industry and presales, mobile and legacy records.')
finally: server.shutdown()
