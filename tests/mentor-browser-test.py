"""Local Chromium test with synthetic public source data. No AI calls; Claude handoff only."""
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
    (intel/'presales.html').write_text("""<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main><section id='rfx'><h2>Customer RFx opportunities</h2><article><h3>RFx reseller opportunity</h3><div class="meta">Test customer</div><p>Actual RFx requirements.</p><details><summary>Presales intelligence</summary><dl><dt>Verified buyer size</dt><dd>Unknown</dd><dt>Pain hypothesis</dt><dd>Illustrative compliance needs</dd></dl><div class="questions"><strong>Buyer requirement questions (paraphrased)</strong><ul><li>Is the fictional bidder annual revenue at least 12.34 crore?</li></ul></div></details><div class="links"><a href="https://example.org/rfx">Official notice</a><a href="https://example.org/rfx.pdf">Original RFx document (PDF)</a></div></article></section><section><h2>Study resources</h2><article class="cat-resource"><h3>Routing design book</h3><div class="cat-chip">Book</div><div class="cat-focus"><p>Routing architecture topics.</p></div><div class="cat-actions"><a href="https://example.org/book">Publisher</a><button type="button" data-ajm-resource="catalog">Ask mentor</button></div></article><article><button class="thumb" data-play="abc">Play</button><h3>External course</h3><div class="note">Course provider</div><a href="https://example.org/video">Watch</a></article></section></main><script src="../../hub/mentor.js?edition=claude-4" defer></script></body></html>""")
    data=root/'latest/data';data.mkdir(parents=True)
    (data/'daily.json').write_text(json.dumps({'updated':'test edition','market':[{'title':'BGP deployment','excerpt':'BGP exchanges routing reachability.','url':'https://example.org/bgp'}]}))
    handler=functools.partial(http.server.SimpleHTTPRequestHandler,directory=tmp)
    server=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        browser=p.chromium.launch(args=['--no-sandbox'],executable_path=os.environ.get('PLAYWRIGHT_CHROMIUM_EXECUTABLE'))
        for width,height in [(1920,1080),(1280,800),(390,844),(768,1024)]:
            page=browser.new_page(viewport={'width':width,'height':height})
            page.add_init_script("""if(!localStorage.getItem('aj-mentor-history-v1')) localStorage.setItem('aj-mentor-history-v1',JSON.stringify([{id:'archived-test',role:'assistant',text:'Legacy archive fixture',updatedAt:1,engine:'Historical response'}]));""")
            page.goto(f'http://127.0.0.1:{server.server_port}/Study-Tracker/hub/')
            page.get_by_text('Latest collection: test edition').wait_for()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.get_by_role('button',name='Context & notes',exact=True).first.click()
            page.get_by_role('dialog').wait_for()
            dialog=page.get_by_role('dialog')
            assert dialog.get_by_text('Legacy archive fixture',exact=True).count()==0
            sidebar=page.get_by_role('complementary',name='Conversations')
            if not sidebar.is_visible(): page.get_by_role('button',name='Toggle conversations').click()
            sidebar.get_by_role('button',name='Archived conversations (legacy)',exact=True).click()
            dialog.get_by_text('Legacy archive fixture',exact=True).wait_for()
            if not sidebar.is_visible(): page.get_by_role('button',name='Toggle conversations').click()
            sidebar.get_by_role('button',name='＋ New conversation').click()
            assert dialog.get_by_text('Legacy archive fixture',exact=True).count()==0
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
            page.get_by_role('button',name='Context & notes',exact=True).first.click()
            assert size.input_value()=='maximized'
            size.select_option('wide')
            page.get_by_role('textbox',name='Question',exact=True).fill('What is BGP?')
            page.get_by_role('button',name='Prepare prompt',exact=True).click()
            prompt=page.get_by_role('textbox',name='Prepared Claude prompt').input_value()
            assert 'What is BGP?' in prompt and 'senior, vendor-neutral' in prompt
            assert page.get_by_role('button',name='Copy & open Mentor 3.1').count()==1
            assert page.get_by_role('combobox',name='Engine',exact=True).count()==0
            assert page.get_by_role('combobox',name='Mentor specialty',exact=True).count()==0
            assert 'Automatically choose the relevant expertise' in prompt and 'Perspective:' not in prompt
            assert page.locator('#load-kokoro,#device-voice,#listen-pasted').count()==0
            # Private link stays device-local; verify contextual handoff using a synthetic URL and stub.
            page.evaluate("() => { window.__opened=[]; window.open=(...args)=>{window.__opened.push(args)}; }")
            page.get_by_role('button',name='Copy & open Mentor 3.1').click()
            page.get_by_text('Paste your private Mentor 3.1 link, then save it.',exact=False).wait_for()
            page.locator('#artifact-url').fill('https://claude.ai/artifact/synthetic-test')
            page.get_by_role('button',name='Save link').click()
            page.get_by_text('Saved on this device.',exact=True).wait_for()
            page.get_by_role('button',name='Back to mentor').click()
            page.get_by_role('button',name='Copy & open Mentor 3.1').click()
            assert page.evaluate('window.__opened[0][0]')=='https://claude.ai/artifact/synthetic-test'
            assert page.evaluate('window.__opened[0][2]')=='noopener,noreferrer'
            assert 'What is BGP?' in page.get_by_role('textbox',name='Prepared Claude prompt').input_value()
            # The standalone launchers should go straight to the same private Artifact.
            page.get_by_role('button',name='Close mentor').click()
            page.locator('#open-artifact-link').click()
            assert page.evaluate('window.__opened[1][0]')=='https://claude.ai/artifact/synthetic-test'
            assert not page.get_by_role('dialog').is_visible()
            page.get_by_role('button',name='Open AJ Mentor 3.1',exact=True).click()
            assert page.evaluate('window.__opened[2][0]')=='https://claude.ai/artifact/synthetic-test'
            assert not page.get_by_role('dialog').is_visible()
            page.get_by_role('button',name='Context & notes',exact=True).click()
            page.get_by_text('Paste Claude’s answer here to save',exact=True).click()
            page.get_by_role('textbox',name='Claude answer').fill('BGP is Border Gateway Protocol (test response).')
            page.get_by_role('button',name='Add Claude answer').click()
            page.get_by_text('Claude Pro • pasted by you',exact=True).wait_for()
            assert page.get_by_text('Border Gateway Protocol',exact=False).count()>0
            assert page.get_by_role('dialog').evaluate('(e)=>e.scrollWidth<=e.clientWidth')
            # Mentor 2.0: saved answer, bookmarking, searchable sidebar, glossary, native voice handoff.
            page.get_by_role('button',name='Bookmark',exact=True).click()
            assert page.get_by_role('button',name='Bookmarked',exact=True).get_attribute('aria-pressed')=='true'
            assert page.locator('#voice-claude').count()==0
            assert page.locator('a[href="https://claude.ai/new"]').count()==0
            sidebar=page.get_by_role('complementary',name='Conversations')
            if not sidebar.is_visible():
                page.get_by_role('button',name='Toggle conversations').click()
            assert sidebar.is_visible()
            page.get_by_role('searchbox',name='Search conversations').fill('BGP')
            assert sidebar.get_by_role('button',name='★ What is BGP?').is_visible()
            page.get_by_role('searchbox',name='Search conversations').fill('')
            sidebar.get_by_role('button',name='Technical glossary').click()
            page.locator('#glossary-query').fill('BGP')
            page.locator('#glossary-results').get_by_text('BGP — Border Gateway Protocol',exact=True).wait_for()
            page.get_by_role('button',name='Close',exact=True).click()
            if not sidebar.is_visible():
                page.get_by_role('button',name='Toggle conversations').click()
            sidebar.get_by_role('button',name='＋ New conversation').click()
            assert page.get_by_role('textbox',name='Question',exact=True).input_value()==''
            if not sidebar.is_visible():
                page.get_by_role('button',name='Toggle conversations').click()
            sidebar.get_by_role('button',name='★ What is BGP?').click()
            assert page.get_by_text('Border Gateway Protocol (test response)',exact=False).count()>0

            page.get_by_role('button',name='Mentor settings').click()
            page.get_by_text('AI engine: Claude Pro only',exact=True).wait_for()
            page.get_by_role('button',name='Back to mentor').click()
            page.get_by_role('button',name='Close mentor').click()
            page.get_by_role('dialog').wait_for(state='hidden')
            page.goto(f'http://127.0.0.1:{server.server_port}/Study-Tracker/latest/intelligence/')
            # A configured resource button opens the private Artifact directly and copies only that resource.
            page.evaluate("""() => {window.__opened=[];window.__copied=[];window.open=(...args)=>{window.__opened.push(args)};Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:(s)=>{window.__copied.push(s);return Promise.resolve()}}});}""")
            cards=page.locator('.daily-item')
            assert cards.count()==3
            for i,excerpt in enumerate(['Actual market excerpt.','Actual customer excerpt.','Actual technology excerpt.']):
                card=cards.nth(i)
                btn=card.locator('.actions').get_by_role('button',name='AJ Mentor 3.1',exact=True)
                btn.wait_for()
                assert btn.evaluate('(e)=>e.getBoundingClientRect().width>75 && e.getBoundingClientRect().height<55')
                assert btn.evaluate('(e)=>{const b=e.getBoundingClientRect(),p=e.closest(".daily-item").getBoundingClientRect();return b.left>=p.left+26 && b.right<=p.right+1}')
                btn.click()
                attached=page.get_by_role('textbox',name='Context to explain',include_hidden=True).input_value()
                assert excerpt in attached
                assert not page.get_by_role('dialog').is_visible()
                assert 'Section: '+['Market radar','Potential customer case studies','Technology signals'][i] in attached
                assert 'Resource: '+['Market example','Customer example','Technology example'][i] in attached
                assert 'Page:' in attached and 'Evidence coverage:' in attached
                assert all(other not in attached for other in ['Actual market excerpt.','Actual customer excerpt.','Actual technology excerpt.'] if other!=excerpt)
                assert page.evaluate('window.__opened.length')==i+1
                assert page.evaluate('window.__opened.at(-1)[0]')=='https://claude.ai/artifact/synthetic-test'
                prompt=page.evaluate('window.__copied.at(-1)')
                assert excerpt in prompt and 'QUESTION:' in prompt
                assert all(other not in prompt for other in ['Actual market excerpt.','Actual customer excerpt.','Actual technology excerpt.'] if other!=excerpt)
                page.get_by_text('Context copied.',exact=False).wait_for()
                page.get_by_role('button',name='Dismiss',exact=True).click()
            # Clipboard denial leaves the review helper available, but still opens Claude.
            page.evaluate("() => {navigator.clipboard.writeText=()=>Promise.reject(Error('denied'))}")
            cards.nth(0).get_by_role('button',name='AJ Mentor 3.1',exact=True).click()
            page.get_by_text('Clipboard unavailable.',exact=False).wait_for()
            page.get_by_role('button',name='Context & notes',exact=True).click()
            assert page.get_by_role('dialog').is_visible()
            assert 'Actual market excerpt.' in page.get_by_role('textbox',name='Prepared Claude prompt').input_value()
            page.get_by_role('button',name='Close mentor').click()
            # Unconfigured browsers retain the context and notes fallback.
            page.evaluate("localStorage.removeItem('aj-mentor-private-artifact-v1')")
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.goto(f'http://127.0.0.1:{server.server_port}/Study-Tracker/latest/intelligence/presales.html')
            page.locator('.links').get_by_role('button',name='AJ Mentor 3.1',exact=True).click()
            size=page.get_by_role('combobox',name='Mentor window size')
            attached=page.get_by_role('textbox',name='Context to explain',include_hidden=True).input_value()
            assert 'Actual RFx requirements.' in attached
            assert 'Section: Customer RFx opportunities' in attached and 'Resource type: RFx / procurement' in attached
            assert '12.34 crore' in attached and 'https://example.org/rfx.pdf' in attached and 'Verified buyer size: Unknown' in attached
            assert 'original document not independently read' in attached
            assert page.get_by_role('button',name='Summarize buyer requirements and pain areas.').count()==1
            page.get_by_role('button',name='Summarize buyer requirements and pain areas.').click()
            assert 'buyer requirements' in page.get_by_role('textbox',name='Question',exact=True).input_value()
            page.get_by_role('textbox',name='Question',exact=True).fill('What is the eligibility requirement?')
            page.get_by_role('button',name='Prepare prompt',exact=True).click()
            followup=page.get_by_role('textbox',name='Prepared Claude prompt').input_value()
            assert 'What is the eligibility requirement?' in followup and '12.34 crore' in followup and 'RFx reseller opportunity' in followup
            assert 'retain the newly selected resource' in followup and 'Perspective:' not in followup and 'Routing architecture topics.' not in followup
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
                page.locator('.links').get_by_role('button',name='AJ Mentor 3.1',exact=True).click()
                assert page.get_by_role('combobox',name='Mentor window size').input_value()=='custom'
            page.get_by_role('button',name='Close mentor').click()
            page.locator('.cat-resource').get_by_role('button',name='AJ Mentor 3.1',exact=True).click()
            attached=page.get_by_role('textbox',name='Context to explain',include_hidden=True).input_value()
            assert 'Resource type: Book' in attached and 'Routing architecture topics.' in attached
            assert 'Actual RFx requirements.' not in attached
            page.get_by_role('button',name='Close mentor').click()
            page.locator('article').filter(has_text='External course').get_by_role('button',name='AJ Mentor 3.1',exact=True).click()
            attached=page.get_by_role('textbox',name='Context to explain',include_hidden=True).input_value()
            assert 'Resource type: Video / course' in attached and 'full source not read' in attached
            assert 'Routing architecture topics.' not in attached
            page.close()
        browser.close()
    server.shutdown()
print('Desktop, mobile and tablet responsive Claude-only Mentor handoff passed')
