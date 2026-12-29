"""Architecture competency test using isolated synthetic learner records."""
import pathlib,http.server,functools,threading,os
from playwright.sync_api import sync_playwright,expect
ROOT=pathlib.Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(server.server_port)
try:
    with sync_playwright() as p:
        exe=os.getenv('CHROMIUM_EXECUTABLE_PATH')
        browser=p.chromium.launch(headless=True,args=['--no-sandbox'],**({'executable_path':exe} if exe else {}))
        ctx=browser.new_context(viewport={'width':1400,'height':1000},accept_downloads=True)
        ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
        page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url)
        page.locator('main a[href="#competency"]').click()
        expect(page.locator('h1')).to_have_text('Architect competency & job readiness')
        expect(page.locator('.comp-matrix tbody tr')).to_have_count(14)
        assert page.evaluate('SEED.tabs.every(([k])=>Object.hasOwn(COMP_DOMAINS,k))')
        expect(page.locator('.comp-stats article').first).to_contain_text('0 / 70')
        page.locator('[name=explain_level]').select_option('3')
        page.get_by_role('button',name='Save competency assessment').click()
        expect(page.locator('#compRatingError')).to_contain_text('enter evidence')
        for d in ['explain','design','integrate','diagnose','defend']:
            page.locator('[name='+d+'_level]').select_option('3')
            page.locator('[name='+d+'_evidence]').fill('Fictional evidence <script>safe</script>')
        page.get_by_role('button',name='Save competency assessment').click()
        expect(page.locator('.comp-stats article').first).to_contain_text('5 / 70')
        expect(page.locator('.comp-stats article').nth(2)).to_contain_text('1 / 14')
        expect(page.locator('.comp-stats article').nth(1)).to_contain_text('15 / 280')
        page.reload()
        expect(page.locator('[name=explain_evidence]')).to_have_value('Fictional evidence <script>safe</script>')
        page.get_by_role('button',name='Industry design studio').click()
        expect(page.locator('#compCase option')).to_have_count(8)
        page.locator('#compCase').select_option('manufacturing')
        expect(page.locator('.comp-node')).to_have_count(4)
        page.locator('#compCaseEvidence').fill('Sanitized OT boundary and validation gaps')
        for x in page.locator('#compCaseForm input[type=checkbox]').all():x.check()
        page.get_by_role('button',name='Save scenario review').click()
        expect(page.locator('.comp-stats article').nth(3)).to_contain_text('1 / 8')
        page.get_by_role('button',name='Open presales workbench').click()
        expect(page.locator('#compArtifact option')).to_have_count(5)
        page.locator('[name=reviewed]').check()
        page.get_by_role('button',name='Save deliverable').click()
        expect(page.locator('#compArtifactError')).to_contain_text('Complete all sections')
        for x in page.locator('#compArtifactForm textarea').all():x.fill('Fictional draft; validation pending.')
        page.get_by_role('button',name='Save deliverable').click()
        expect(page.locator('.comp-stats article').nth(3)).to_contain_text('1 / 40')
        with page.expect_download() as d:page.get_by_role('button',name='Download draft (.md)').click()
        assert d.value.suggested_filename=='manufacturing-hld-learning-draft.md'
        assert 'Fictional draft' in pathlib.Path(d.value.path()).read_text()
        assert page.evaluate("""()=>{const d=JSON.parse(localStorage.getItem('aj-study-v1'));return d.meta_competency_v1_basic.explain.level===3&&d.meta_competency_case_v1_manufacturing.gates.validation&&d.meta_competency_artifact_v1_manufacturing_hld.reviewed&&!Object.keys(d).some(k=>k.startsWith('item_'))}""")
        page.set_viewport_size({'width':390,'height':844})
        for label in ['Competency scorecard','Industry design studio','Presales workbench']:
            page.get_by_role('button',name=label,exact=True).click()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),label
        page.get_by_role('button',name='Competency scorecard').click()
        page.get_by_role('button',name='Related architecture practice').click()
        expect(page.locator('h1')).to_have_text('Architecture in practice')
        assert not errors,errors
        browser.close()
    print('PASS: navigation, evidence scoring, persistence, case review, deliverable gates/download, mobile and existing practice link.')
finally:server.shutdown()
