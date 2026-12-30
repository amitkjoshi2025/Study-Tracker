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
    page.locator('[data-cat-id="B01"] button[data-ajm-resource]').click()
    mentor=page.locator("aj-technical-mentor")
    expect(mentor.locator("dialog")).to_be_visible()
    expect(mentor.locator("#context")).to_have_value(__import__('re').compile("Solution Architecture Foundations"))
    expect(mentor.locator("#domain option")).to_have_count(13)
    assert {'Automatic — resource-aware','Architecture mentor','Enterprise Architecture mentor','Pre-sales mentor','Cybersecurity mentor','Cloud mentor','Interview mentor','OEM mentor'}.issubset(set(mentor.locator("#domain option").all_text_contents()))
    mentor.locator("#question").fill("BGP")
    mentor.locator("#prepare-prompt").click()
    prompt=mentor.locator("#claude-prompt").input_value()
    assert "BGP" in prompt and "Solution Architecture Foundations" in prompt
    assert "senior, vendor-neutral" in prompt
    expect(mentor.get_by_role("button",name="Copy & open Mentor 3.1")).to_be_visible()
    # Never request an external AI response in CI. Exercise explicit import of a synthetic answer.
    mentor.locator("#return-answer summary").click()
    mentor.locator("#claude-answer").fill("BGP means Border Gateway Protocol (synthetic Claude response).")
    mentor.locator("#import-answer").click()
    expect(mentor.locator(".log")).to_contain_text("Border Gateway Protocol",timeout=15000)
    expect(mentor.locator(".log")).to_contain_text("Claude Pro • pasted by you")
    mentor.get_by_role("button",name="Save to study notes").last.click()
    expect(mentor.locator(".status")).to_contain_text("Saved to this tracker")
    assert page.evaluate("""()=>{let d=JSON.parse(localStorage.getItem('aj-study-v1'));return d['item_tcpip-9'].done===1057&&Object.keys(d).some(k=>k.startsWith('note_mentor_')&&d[k].title.includes('BGP'))}""")
    mentor.get_by_role("button",name="Save to study notes").last.click()
    expect(mentor.locator(".status")).to_contain_text("already")
    mentor.locator("#settings").click()
    mentor.locator("#depth").select_option("Architect")
    mentor.locator("#back").click()
    mentor.locator("#close").click()
    page.set_viewport_size({"width":390,"height":844})
    page.locator('[data-cat-id="B01"] button[data-ajm-resource]').click()
    assert mentor.locator("dialog").evaluate("(el)=>el.scrollWidth<=el.clientWidth+1")
    mentor.locator("#close").click()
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
    page.locator("#catQ").fill("9781780177359");page.locator('[data-cat-id="B01"] button[data-ajm-resource]').click()
    expect(page.locator("aj-technical-mentor dialog")).to_be_visible()
    ctx.close();browser.close()
 print("PASS: one existing Study Hub, direct catalog mentor context, 13 resource-aware specialties, prepared Claude prompt and explicit pasted response, explicit deduplicated notes, mobile and offline catalog.")
finally: server.shutdown()
