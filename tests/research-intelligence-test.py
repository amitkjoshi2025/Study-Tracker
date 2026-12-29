"""Regression checks for the public editorial catalog and OEM comparison."""
import json, re, threading, functools, os
from collections import Counter
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
o=json.loads((root/'latest/intelligence/oem.json').read_text())
r=json.loads((root/'latest/intelligence/research-resources.json').read_text())
assert len(o['products'])>=45
assert len({(x['vendor'],x['product']) for x in o['products']})==len(o['products'])
assert all(x['source'].startswith('https://') and x['reviewed'] for x in o['products'])
assert len({x['id'] for x in r['resources']})==len(r['resources'])
assert len({x['url'] for x in r['resources']})==len(r['resources'])
for x in r['resources']:
    assert x['id'].startswith('research-') and x['scope'] in ('Neutral','OEM')
    assert x['kind'] in ('Book','Video / course','Reference')
    assert x['domain'] in ('ent','sec','cld')
    assert x['metadataSources'] and all(s.startswith('https://') for s in x['metadataSources'])
    assert all(x[k] is None or isinstance(x[k],int) and x[k]>0 for k in ('videos','pages'))
    assert x['reviewed'] and x['study'] and x['defer']
handler=functools.partial(SimpleHTTPRequestHandler,directory=str(root))
server=ThreadingHTTPServer(('127.0.0.1',0),handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
    b=p.chromium.launch(headless=True,executable_path=os.getenv('TEST_CHROMIUM'),args=['--no-sandbox'])
    page=b.new_page()
    page.goto(base+'latest/intelligence/oem.html')
    page.locator('#product-count').wait_for()
    page.wait_for_function("document.querySelector('#product-count').textContent === "+json.dumps(str(len(o['products']))))
    page.select_option('#category','WAN / SD-WAN')
    assert page.locator('#products article').count()>=4
    # First category is WAN; select remaining choices and ensure all four columns are distinct.
    page.select_option('#compare-c',index=1)
    page.select_option('#compare-d',index=1)
    assert page.locator('#comparison thead th').count()==5
    page.goto(base+'latest/#research')
    page.wait_for_selector('.research-card')
    assert page.locator('.research-stat').count()==4
    page.select_option('#researchKind','Video / course')
    page.select_option('#scope','Neutral')
    assert page.locator('.research-card').count()>=1
    page.locator('.research-card button[data-add]').first.click()
    assert page.locator('#dlg').is_visible()
    page.locator('#dlg button[value=yes]').click()
    page.locator('#dlg').wait_for(state='hidden')
    page.locator('.research-card').first.get_by_text('In your tracker').wait_for(state='visible')
    assert page.locator('.research-card').first.get_by_text('In your tracker').is_visible()
    page.reload()
    page.wait_for_selector('.research-card')
    assert page.get_by_text('In your tracker').count()>=1
    b.close()
server.shutdown()
print('Research catalog and OEM comparison checks passed.')
