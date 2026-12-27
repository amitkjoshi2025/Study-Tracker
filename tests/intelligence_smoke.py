"""Run from repo root with Playwright Chromium installed."""
from pathlib import Path
import json
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from functools import partial
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
catalog = json.loads((root / "latest/intelligence/catalog.json").read_text())
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(root)))
Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for width in (1280, 390):
            page = browser.new_page(viewport={"width": width, "height": 900})
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"http://127.0.0.1:{server.server_port}/latest/intelligence/")
            expect(page.get_by_role("heading", name="Daily intelligence shortlist")).to_be_visible()
            expect(page.locator(".daily-column")).to_have_count(3)
            for column in page.locator(".daily-column").all():
                assert 5 <= column.locator(".daily-item").count() <= 7
            expect(page.get_by_role("heading", name="Focus for your architecture role")).to_be_visible()
            for view, heading in [
                ("Market & Technology", "Market radar"),
                ("Case Studies", f"{len(catalog['cases'])} matching case studies"),
                ("Statistics", "Published market and risk evidence"),
                ("Presales Toolkit", "Presales, sales & marketing toolkit"),
                ("My Library", "Saved resources"),
                ("Source Health", "Last collection health"),
            ]:
                page.get_by_role("button", name=view, exact=True).click()
                expect(page.get_by_role("heading", name=heading, exact=True)).to_be_visible()
            page.get_by_role("button", name="Case Studies", exact=True).click()
            page.locator('select[data-filter="vertical"]').select_option("Manufacturing")
            expect(page.get_by_role("heading", name=f"{sum(c['vertical'] == 'Manufacturing' for c in catalog['cases'])} matching case studies")).to_be_visible()
            page.get_by_role("button", name="Bookmark", exact=True).first.click()
            page.get_by_role("button", name="My Library", exact=True).click()
            expect(page.get_by_role("button", name="Remove bookmark")).to_have_count(1)
            page.reload()
            page.get_by_role("button", name="My Library", exact=True).click()
            expect(page.get_by_role("button", name="Remove bookmark")).to_have_count(1)
            page.get_by_role("button", name="Customer Matrix", exact=True).click()
            expect(page.locator("tbody tr")).to_have_count(len(catalog["verticals"]) * len(catalog["segments"]))
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "Page overflows viewport"
            assert not errors, errors
            page.goto(f"http://127.0.0.1:{server.server_port}/latest/intelligence/cybersecurity/")
            expect(page.get_by_role("heading", name="Top 5 known-exploited vulnerabilities")).to_be_visible()
            assert 1 <= page.locator(".cyber-card").count() <= 5
            page.get_by_role("button", name="Top 10", exact=True).click()
            assert 1 <= page.locator(".cyber-card").count() <= 10
            page.locator(".cyber-card summary").first.click()
            expect(page.locator(".cyber-card details").first).to_have_attribute("open", "")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "Cyber page overflows"
            assert not errors, errors
            page.goto(f"http://127.0.0.1:{server.server_port}/latest/intelligence/cybersecurity/incidents/")
            expect(page.get_by_role("heading", name="Incident investigations", exact=True)).to_be_visible()
            assert 1 <= page.locator(".incident-card").count() <= 3
            page.get_by_role("button", name="Historical lessons").click()
            expect(page.get_by_role("heading", name="Sony Pictures Entertainment")).to_be_visible()
            page.get_by_role("button", name="Follow-up queue").click()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "Incident page overflows"
            page.goto(f"http://127.0.0.1:{server.server_port}/latest/intelligence/oem.html")
            expect(page.get_by_role("heading", name="Microsoft Sentinel", exact=True)).to_be_visible()
            assert not errors, errors
            page.goto(f"http://127.0.0.1:{server.server_port}/latest/intelligence/presales.html")
            expect(page.locator("#advanced h2")).to_have_text("Advanced 12-week track · experienced consulting professionals")
            expect(page.locator("#advanced tbody tr")).to_have_count(12)
            presales = json.loads((root / "latest/intelligence/presales-resources.json").read_text())
            expect(page.locator("#daily article")).to_have_count(len(presales["daily"]))
            assert 5 <= len(presales["daily"]) <= 7
            expect(page.locator("#resources article")).to_have_count(len(presales["sources"]))
            expect(page.locator("#questions article")).to_have_count(13)
            page.locator("#daily input").first.check()
            expect(page.locator("#progress")).to_contain_text("1 of")
            page.locator("#category").select_option("Job intelligence")
            expect(page.locator("#resources article")).to_have_count(sum(s["category"]=="Job intelligence" for s in presales["sources"]))
            page.locator("#role").select_option("Presales leader")
            assert page.locator("#questions article").count() < 13
            page.locator("#questions textarea").first.fill("Practice answer")
            page.reload()
            expect(page.locator("#daily input").first).to_be_checked()
            expect(page.locator("#questions textarea").first).to_have_value("Practice answer")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "Presales page overflows"
            assert not errors, errors
            page.close()
        browser.close()
finally:
    server.shutdown()
print("Desktop and mobile portal smoke tests passed.")

