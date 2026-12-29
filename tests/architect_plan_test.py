"""Browser smoke test for the infrastructure architecture roadmap.
Run from the repository with Python Playwright and a Chromium browser installed.
All learner state in this test is synthetic and isolated in a fresh browser context.
"""
import functools
import http.server
import json
import pathlib
import re
import os
import threading
from playwright.sync_api import sync_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parents[1]
html = (ROOT / "index.html").read_text(encoding="utf-8")
seed = json.loads(re.search(r"^const SEED = (.*);$", html, re.M).group(1))
items = seed["items"]
labs = [i for i in items if i.get("planWeek")]
assert len(labs) == 24
assert len({i["id"] for i in items}) == len(items)
assert {i["planWeek"] for i in labs} == set(range(1, 25))
assert {i["tab"] for i in labs} == {key for key, _ in seed["tabs"]}
assert all(i["type"] == "handson" and i["total"] == 1 for i in labs)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass

server = http.server.ThreadingHTTPServer(
    ("127.0.0.1", 0), functools.partial(Quiet, directory=str(ROOT))
)
thread = threading.Thread(target=server.serve_forever, daemon=True)
thread.start()
url = "http://127.0.0.1:" + str(server.server_port)
try:
    with sync_playwright() as playwright:
        chromium = os.environ.get("CHROMIUM_EXECUTABLE_PATH")
        browser = playwright.chromium.launch(
            headless=True, args=["--no-sandbox"],
            **({"executable_path": chromium} if chromium else {})
        )
        context = browser.new_context(viewport={"width": 1280, "height": 900})
        context.route("**/*", lambda route: route.continue_() if route.request.url.startswith(url) else route.abort())
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(url)
        expect(page.locator("h1")).to_have_text("Study performance")
        # Synthetic historical completion must survive the added curriculum.
        page.evaluate("""() => localStorage.setItem('aj-study-v1', JSON.stringify({
          'item_tcpip-9': {id:'tcpip-9', status:'completed', done:1057, updatedAt:1}
        }))""")
        page.reload()
        expect(page.locator(".dash-completion")).to_contain_text("completed")
        expect(page.locator('nav a[data-go="tcpip"] small')).to_contain_text("1/")
        page.get_by_text("Open architect study plan", exact=True).click()
        expect(page.locator("h1")).to_have_text("Architect study plan")
        expect(page.locator(".arch-weeks button")).to_have_count(24)
        expect(page.locator(".arch-score strong")).to_have_text("0/24")
        # Inherited reference, lab, and week navigation are functional.
        page.locator('.arch-weeks button[data-arch-week="2"]').click()
        expect(page.locator(".arch-detail h2")).to_have_text("TCP/IP & packet-level troubleshooting")
        page.get_by_role("button", name="Open starter lab in tracker").click()
        expect(page.locator("h1")).to_have_text("TCP/IP & System Design")
        card = page.locator('[data-id="archlab-v1-02"]')
        expect(card).to_be_visible()
        expect(card).to_contain_text("Week 02")
        card.locator("select[data-f=status]").select_option("completed")
        page.wait_for_function("""() => JSON.parse(localStorage.getItem('aj-study-v1'))['item_archlab-v1-02'].status==='completed'""")
        page.locator('nav a[data-go="architect"]').click()
        expect(page.locator(".arch-detail h2")).to_have_text("TCP/IP & packet-level troubleshooting")
        expect(page.locator(".arch-score small")).to_have_text("1/24 starter labs marked complete")
        # Lab alone is insufficient. Save all gates and nonempty evidence.
        page.locator("#archEvidence").fill("Test capture <script>not executable</script>; HLD and rollback notes.")
        for gate in page.locator("#archForm input[type=checkbox]").all():
            gate.check()
        page.get_by_role("button", name="Save checkpoint").click()
        expect(page.locator(".arch-score strong")).to_have_text("1/24")
        expect(page.locator('#archEvidence')).to_have_value("Test capture <script>not executable</script>; HLD and rollback notes.")
        assert page.evaluate("""() => {
          const d=JSON.parse(localStorage.getItem('aj-study-v1'));
          return d['meta_archplan_v1_02'].gates.design && d['meta_archplan_v1_02'].evidence.includes('<script>')
            && d['item_tcpip-9'].done===1057;
        }""")
        page.reload()
        page.locator('.arch-weeks button[data-arch-week="2"]').click()
        expect(page.locator(".arch-score strong")).to_have_text("1/24")
        expect(page.locator("#archForm input[name=design]")).to_be_checked()
        page.locator("#archForm input[name=design]").uncheck()
        page.get_by_role("button", name="Save checkpoint").click()
        expect(page.locator(".arch-score strong")).to_have_text("0/24")
        # Mobile navigation remains available, and plan does not introduce horizontal overflow.
        page.set_viewport_size({"width": 390, "height": 844})
        page.locator("#jump").select_option("architect")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
        expect(page.locator(".arch-detail")).to_be_visible()
        assert not errors, errors
        # Shared tracker is still compatible with the other two trackers.
        for slug in ("security", "cloud"):
            page.goto(url + "/" + slug + "/")
            expect(page.locator("h1")).to_have_text("Study performance")
            assert page.locator('#jump option[value="architect"]').count() == 1
            page.locator("#jump").select_option("architect")
            expect(page.locator("h1")).to_have_text("Architect study roadmap")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1")
        assert not errors, errors
        browser.close()
finally:
    server.shutdown()
    server.server_close()
print("PASS: 24 unique labs across 14 domains, legacy progress, lab links, checkpoint gating, persistence, mobile layout, Cloud/Security compatibility.")
