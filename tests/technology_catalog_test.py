"""Browser checks using synthetic learner state; no account or external access."""
import functools, http.server, pathlib, threading, os
from playwright.sync_api import sync_playwright, expect
ROOT=pathlib.Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url="http://127.0.0.1:"+str(server.server_port)
try:
    with sync_playwright() as p:
        chrome=os.getenv("CHROMIUM_EXECUTABLE_PATH")
        browser=p.chromium.launch(headless=True,args=["--no-sandbox"],**({"executable_path":chrome} if chrome else {}))
        context=browser.new_context(viewport={"width":1280,"height":900})
        context.route("**/*",lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
        page=context.new_page()
        errors=[]
        page.on("pageerror",lambda error:errors.append(str(error)))
        page.goto(url)
        page.evaluate("""() => localStorage.setItem('aj-study-v1',JSON.stringify({'item_tcpip-9':{id:'tcpip-9',status:'completed',done:1057,updatedAt:1}}))""")
        page.reload()
        page.get_by_role("link",name="Open technology catalog").click()
        expect(page.locator("h1")).to_have_text("Technology resource catalog")
        expect(page.locator(".cat-resource")).to_have_count(95)
        expect(page.locator(".cat-balance")).to_contain_text("24 neutral · 24 OEM")
        expect(page.locator(".cat-balance")).to_contain_text("16 neutral · 16 OEM")
        page.locator("#catScope").select_option("Neutral")
        page.locator("#catKind").select_option("Book")
        expect(page.locator(".cat-resource")).to_have_count(24)
        page.locator("#catQ").fill("Solution Architecture Foundations")
        expect(page.locator(".cat-resource")).to_have_count(1)
        card=page.locator('[data-cat-id="B01"]')
        expect(card).to_contain_text("Mark Lovatt")
        expect(card).to_contain_text("340")
        card.get_by_role("button",name="Add to my tracker").click()
        expect(card.get_by_role("button",name="Open tracked item")).to_be_visible()
        assert page.evaluate("""() => {
          const d=JSON.parse(localStorage.getItem('aj-study-v1'));
          return d['item_tcpip-9'].done===1057 && d['item_cat-v2-b01'].total===340 && d['item_cat-v2-b01'].catalogId==='B01';
        }""")
        card.get_by_role("button",name="Open tracked item").click()
        expect(page.locator('[data-id="cat-v2-b01"]')).to_contain_text("340 source-listed pages")
        page.locator('nav a[data-go="catalog"]').click()
        page.locator("#catReset").click()
        page.locator("#catQ").fill("Segment Routing Training on IOS")
        expect(page.locator(".cat-resource")).to_have_count(1)
        course=page.locator('[data-cat-id="C13"]')
        expect(course).to_contain_text("11h 25m 46s")
        expect(course).to_contain_text("Not publicly confirmed")
        course.get_by_role("button",name="Add to my tracker").click()
        assert page.evaluate("""() => JSON.parse(localStorage.getItem('aj-study-v1'))['item_cat-v2-c13'].total===null""")
        page.locator('nav a[data-go="architect"]').click()
        page.locator('.arch-weeks button[data-arch-week="7"]').click()
        page.locator("#archCurated").click()
        expect(page.locator("#catWeek")).to_have_value("7")
        expect(page.locator('[data-cat-id="B27"]')).to_be_visible()
        page.reload()
        expect(page.locator("h1")).to_have_text("Technology resource catalog")
        page.locator("#catQ").fill("Solution Architecture Foundations")
        expect(page.locator('[data-cat-id="B01"] button')).to_have_text("Open tracked item")
        page.set_viewport_size({"width":390,"height":844})
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth+1"), "Mobile horizontal overflow"
        assert not errors, errors
        context.close()
        browser.close()
    print("PASS: browser catalog, filters, progress preservation, no invented video totals, week navigation, mobile.")
finally:
    server.shutdown()
