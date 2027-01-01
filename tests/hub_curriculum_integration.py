"""Test the single existing AJ Study Hub with the new catalog. Synthetic personal records only."""
import functools,http.server,pathlib,threading
from playwright.sync_api import sync_playwright,expect
ROOT=pathlib.Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}"
try:
 with sync_playwright() as p:
    browser=p.chromium.launch(args=["--no-sandbox"])
    ctx=browser.new_context(viewport={"width":1280,"height":900},service_workers="block")
    ctx.route("**/*",lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
    page=ctx.new_page();page.goto(url)
    page.evaluate("""()=>localStorage.setItem('aj-study-v1',JSON.stringify({'item_tcpip-9':{id:'tcpip-9',status:'completed',done:1057,updatedAt:1}}))""")
    page.reload()
    page.get_by_role("link",name="Open technology catalog").click()
    page.locator("#catQ").fill("9781780177359")
    expect(page.locator('[data-cat-id="B01"]')).to_be_visible()
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    page.goto(url+"/hub/")
    expect(page.get_by_role("link",name="Technology resource catalog",exact=False)).to_be_visible()
    expect(page.get_by_role("link",name="Architect study plan",exact=False)).to_be_visible()
    ctx.close()
    # A single existing SW provides public offline shell and catalog resources.
    ctx=browser.new_context(service_workers="allow");page=ctx.new_page()
    page.goto(url+"/hub/")
    page.wait_for_function("navigator.serviceWorker.controller !== null",timeout=45000)
    assert page.evaluate("""async()=>Boolean(await caches.match(location.origin+'/technology-catalog-data.js'))""")
    page.goto(url+"/#catalog");expect(page.locator(".cat-resource")).to_have_count(95)
    ctx.set_offline(True);page.reload();expect(page.locator(".cat-resource")).to_have_count(95)
    page.locator("#catQ").fill("9781780177359")
    expect(page.locator('[data-cat-id="B01"]')).to_be_visible()
    ctx.close();browser.close()
 print("PASS: one existing Study Hub, catalog search, mobile and offline catalog.")
finally: server.shutdown()
