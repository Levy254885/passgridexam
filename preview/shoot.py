import sys, time
from playwright.sync_api import sync_playwright
B = "http://localhost:3100"; O = "/mnt/user-data/outputs/previews/"
slug = "a-level-biology-revision-questions-sample"
pages = [("01-home", "/"), ("02-marketplace", "/resources"), ("03-search-biology", "/resources?q=biology"), ("04-resource-detail", f"/resources/biology/{slug}"), ("05-cart", "/cart"), ("06-login", "/login"),
  ("07-student-library", "/dashboard"), ("08-admin-overview", "/admin"), ("09-admin-resources", "/admin/resources"), ("10-admin-resource-editor", "/admin/resources/r1"), ("11-admin-orders", "/admin/orders"), ("12-admin-users", "/admin/users")]
mobile = ["01-home", "02-marketplace", "04-resource-detail", "05-cart"]
with sync_playwright() as p:
    b = p.chromium.launch()
    for tag, vp in (("desktop", {"width": 1280, "height": 800}), ("mobile", {"width": 390, "height": 844})):
        ctx = b.new_context(viewport=vp, device_scale_factor=1); ctx.add_init_script('localStorage.setItem("pg_cart", JSON.stringify(["r1","r2"]))')
        pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        for name, path in pages:
            if tag == "mobile" and name not in mobile: continue
            pg.goto(B + path, wait_until="networkidle", timeout=90000); time.sleep(1.2)
            pg.screenshot(path=f"{O}{name}-{tag}.png", full_page=True)
            ov = pg.evaluate("document.documentElement.scrollWidth > window.innerWidth")
            print(tag, name, "h-overflow" if ov else "ok", flush=True)
        print(tag, "page errors:", errs[:3])
    b.close()
