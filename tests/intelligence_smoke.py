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
            oem = json.loads((root / "latest/intelligence/oem.json").read_text())
            expect(page.locator("#products article")).to_have_count(len(oem["products"]))
            page.locator("#vendor").select_option("RUCKUS Networks")
            expect(page.locator("#products article")).to_have_count(sum(x["vendor"] == "RUCKUS Networks" for x in oem["products"]))
            expect(page.locator("#products .limit").first).to_be_visible()
            page.locator("#products summary").first.click()
            expect(page.get_by_text("Artemis Hospital, India", exact=True)).to_be_visible()
            page.locator("#vendor").select_option("")
            expect(page.locator("#comparison table")).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "OEM page overflows"
            assert not errors, errors
            page.goto(f"http://127.0.0.1:{server.server_port}/latest/intelligence/presales.html")
            presales = json.loads((root / "latest/intelligence/presales-intelligence.json").read_text())
            expect(page.locator("#edition")).to_have_text(presales["reviewed"])
            for section in ("market", "rfx", "standards"):
                expect(page.locator(f"#{section} article")).to_have_count(min(7, sum(not x.get('archive', False) for x in presales[section])))
            expect(page.locator("#documents article")).to_have_count(len(presales["rfx"]))
            page.locator("#type").select_option("RFP")
            expect(page.locator("#documents article")).to_have_count(sum(s["type"] == "RFP" for s in presales["rfx"]))
            page.locator("#type").select_option("")
            page.locator("#search").fill("GCP")
            expect(page.locator("#documents article")).to_have_count(1)
            page.locator("#search").fill("")
            page.locator("#scale").select_option("Small / local IT scope")
            expect(page.locator("#documents article")).to_have_count(sum(s.get("scale") == "Small / local IT scope" for s in presales["rfx"]))
            page.locator("#scale").select_option("")
            page.locator("#type").select_option("Pre-bid Q&A")
            expect(page.locator("#documents article")).to_have_count(1)
            page.locator("#documents summary").first.click()
            expect(page.locator("#documents .questions")).to_be_visible()
            page.locator("#type").select_option("")
            expect(page.locator("#matrix tr")).to_have_count(len(presales["verticals"]))
            expect(page.locator("#rfx article").first.get_by_text("Original RFx document (PDF)")).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "Presales page overflows"
            assert not errors, errors
            page.close()
        browser.close()
finally:
    server.shutdown()
print("Desktop and mobile portal smoke tests passed.")

