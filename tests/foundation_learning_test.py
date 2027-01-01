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
    for slug,n,count in [('programming',12,29),('ai-ml',14,27),('quantum',12,28)]:
        page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url+'/'+slug+'/')
        expect(page.locator('h1')).to_have_text('Study performance')
        expect(page.locator('.fd-start')).to_be_visible()
        assert page.evaluate('F_INITIAL[APP.slug].every(id=>{const r=F_RES.find(x=>x.id===id), i=getItem("learn-"+id);return i&&i.tab===r.topics[0]&&i.url===r.url&&i.type===(r.kind==="course"?"watching":"reading")})')
        assert page.evaluate('allItems().length')==count+n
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
        assert page.evaluate('F_RES.length')>=count
        expect(page.locator('.fd-resource')).to_have_count(page.evaluate('F_RES.length'))
        for kind,label in [('article','Article'),('blog','Technical blog'),('paper','Research paper'),('reference','Reference')]:
            page.locator('#fd-kind').select_option(kind)
            expect(page.locator('.fd-resource')).to_have_count(page.evaluate('(kind)=>F_RES.filter(r=>r.kind===kind).length',kind))
            expect(page.locator('.fd-resource .fd-tags span').first).to_have_text(label)
            assert page.locator('[data-f-log]').count()>0
            target=page.evaluate('(kind)=>F_RES.find(r=>r.kind===kind&&F_INITIAL[APP.slug].includes(r.id))',kind)
            log=page.locator('[data-f-log="'+target['id']+'"]')
            expect(log).to_have_text('Study log')
            log.click()
            item=page.locator('.item[data-id="learn-'+target['id']+'"]')
            expect(item).to_be_visible()
            expect(item.get_by_role('link',name='Open',exact=True)).to_have_attribute('href',target['url'])
            page.locator('nav [data-go="catalog"]').click()
        page.locator('#fd-reset').click()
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
        # Simulate a device that saved progress before this catalogue batch, and an explicit deletion.
        preserved=page.evaluate('F_RES[0].id')
        deleted=page.evaluate('F_RES.find(r=>r.kind==="paper").id')
        page.evaluate('([a,b])=>{const i=getItem("learn-"+a);saveItem({...i,done:3,status:"progress",title:"Personal edited title"});put("item_learn-"+b,{deleted:true});}',[preserved,deleted])
        page.reload()
        assert page.evaluate('(id)=>getItem("learn-"+id).done===3&&getItem("learn-"+id).title==="Personal edited title"&&status(getItem("learn-"+id))==="progress"',preserved)
        assert page.evaluate('(id)=>!getItem("learn-"+id)',deleted)
        assert page.evaluate('new Set(allItems().map(i=>i.id)).size===allItems().length')
        page.close()
    # New cross-domain wiring: fresh context, synthetic task links, no private account.
    ctx.close()
    ctx=browser.new_context(viewport={'width':1280,'height':900},service_workers='block')
    ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
    page=ctx.new_page(); errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
    for slug in ('programming','ai-ml','quantum'):
        page.goto(url+'/'+slug+'/#architect')
        first=page.evaluate('F_TRACK.modules[0].id')
        item='practice-'+first
        page.goto(url+'/tasks/#new='+slug+':'+item)
        expect(page.locator('#dlg')).to_be_visible()
        expect(page.locator('#dlg select[name=src]')).to_have_value(slug)
        expect(page.locator('#dlg select[name=pick]')).to_have_value(item)
        title=page.locator('#dlg input[name=title]').input_value()
        page.locator('#dlg button.pri').click()
        expect(page.locator('#dlg')).not_to_be_visible()
        card=page.locator('.task').filter(has_text=title)
        card.locator('[data-tick]').check()
        page.wait_for_function("(args)=>JSON.parse(localStorage.getItem(args.key)||'{}')['item_'+args.item]?.done===1",arg={'key':'aj-'+slug+'-v1','item':item})
        page.goto(url+'/'+slug+'/#overview')
        assert page.evaluate('(id)=>getItem(id).done===1 && fStats().done===0',item)
    page.goto(url+'/hub/')
    expect(page.locator('.progress-cell')).to_have_count(6)
    for slug in ('programming','ai-ml','quantum'):
        expect(page.locator('.progress-cell[href="../'+slug+'/"]')).to_contain_text('1 /')
    page.get_by_role('link',name='Cross-domain workbench').click()
    expect(page.locator('article.scenario')).to_have_count(6)
    page.set_viewport_size({'width':390,'height':844})
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    assert not errors,errors
    ctx.close();browser.close()
 print('PASS: 3 learning portals, evidence gates, topic mapping, progress persistence, independent item logs, projects, comparison, mobile.')
finally: server.shutdown()
