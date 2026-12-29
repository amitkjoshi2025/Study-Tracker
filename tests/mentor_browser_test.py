"""Synthetic browser-only tests. Never load real learner data, paid courses or external AI."""
import functools, http.server, pathlib, threading, os, json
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
    ctx=browser.new_context(viewport={"width":1280,"height":900},service_workers="block")
    calls=[]
    def route(r):
      u=r.request.url
      if u.startswith(url):r.continue_()
      elif u.startswith("https://test-mentor.workers.dev/"):
        calls.append((r.request.method,u,r.request.post_data))
        headers={"access-control-allow-origin":url,"access-control-allow-headers":"authorization,content-type","access-control-allow-methods":"GET,POST,OPTIONS"}
        if r.request.method=="OPTIONS":r.fulfill(status=200,headers=headers,body="")
        elif u.endswith("/health"):r.fulfill(status=200,headers=headers,json={"service":"AJ AI Technical Mentor","ready":True})
        else:r.fulfill(status=200,headers=headers,json={"answer":"Synthetic OSPF explanation.","model":"mock"})
      else:r.abort()
    ctx.route("**/*",route)
    page=ctx.new_page();errors=[];page.on("pageerror",lambda error:errors.append(str(error)))
    page.goto(url)
    page.evaluate("""() => localStorage.setItem('aj-study-v1',JSON.stringify({'item_tcpip-9':{id:'tcpip-9',status:'completed',done:1057,updatedAt:1}}))""")
    page.reload()
    page.get_by_role("link",name="Open technology catalog").click()
    page.locator("#catQ").fill("9781780177359")
    page.locator('[data-cat-id="B01"] button[data-ajm-resource]').click()
    dlg=page.locator("#ajm-dialog");expect(dlg).to_be_visible()
    expect(page.locator("#ajm-context-label")).to_contain_text("Solution Architecture Foundations")
    expect(page.locator("#ajm-excerpt")).not_to_have_value("")
    page.locator("#ajm-question").fill("What is BGP?")
    page.locator("#ajm-ask").click()
    expect(page.locator("#ajm-chat")).to_contain_text("Border Gateway Protocol")
    expect(page.locator("#ajm-chat")).to_contain_text("Curated glossary")
    assert calls==[], "Unconnected local mode must not transmit questions"
    page.locator("#ajm-save").click()
    expect(page.locator("#ajm-status")).to_have_text("Answer saved on this device only.")
    page.locator("#ajm-save-note").click()
    assert page.evaluate("""() => {const d=JSON.parse(localStorage.getItem('aj-study-v1'));return d['item_tcpip-9'].done===1057 && Object.keys(d).some(k=>k.startsWith('note_mentor_')&&d[k].title.includes('BGP'))}""")
    page.locator("#ajm-ai-details summary").click()
    page.locator("#ajm-endpoint").fill("https://test-mentor.workers.dev")
    page.locator("#ajm-secret").fill("synthetic-testing-access-code-012345")
    page.locator("#ajm-consent").check()
    page.locator("#ajm-connect").click()
    expect(page.locator("#ajm-state")).to_contain_text("AI connected")
    page.locator("#ajm-question").fill("OSPF convergence")
    page.locator("#ajm-ask").click()
    expect(page.locator("#ajm-chat")).to_contain_text("Synthetic OSPF explanation.")
    assert any("OSPF convergence" in (c[2] or "") for c in calls), calls
    assert not any("item_tcpip" in (c[2] or "") or "synthetic-testing-access-code" in (c[2] or "") for c in calls)
    page.locator("#ajm-close").click()
    page.set_viewport_size({"width":390,"height":844})
    page.locator("#ajm-launch").click()
    expect(dlg).to_be_visible()
    assert page.evaluate("document.querySelector('#ajm-dialog').scrollWidth <= innerWidth+1"),"Mentor horizontal overflow"
    page.locator("#ajm-close").click()
    for path in ["cloud/","security/","tasks/","latest/","latest/intelligence/","latest/intelligence/presales.html","latest/intelligence/oem.html","latest/intelligence/cybersecurity/","latest/intelligence/cybersecurity/incidents/"]:
      page.goto(url+"/"+path)
      expect(page.locator("#ajm-launch")).to_be_visible()
      page.locator("#ajm-launch").click();expect(dlg).to_be_visible()
      page.locator("#ajm-close").click()
    assert not errors,errors
    ctx.close()
    # Real service worker, public shell only. No external requests necessary.
    pwa=browser.new_context(service_workers="allow")
    pg=pwa.new_page();pg.goto(url)
    pg.wait_for_function("navigator.serviceWorker.controller !== null",timeout=45000)
    assert pg.evaluate("""async()=>{const reg=await navigator.serviceWorker.ready;return reg.scope.startsWith(location.origin)&&!!(await caches.match(location.origin+'/mentor.js'))}""")
    pwa.set_offline(True);pg.reload();expect(pg.locator("#ajm-launch")).to_be_visible()
    pg.locator("#ajm-launch").click();pg.locator("#ajm-question").fill("BGP")
    pg.locator("#ajm-ask").click();expect(pg.locator("#ajm-chat")).to_contain_text("Border Gateway Protocol")
    pwa.close();browser.close()
  print("PASS: desktop, mobile, all ten portal pages, context, local answers, mock connected AI, explicit notes, offline PWA.")
finally:
  server.shutdown()
