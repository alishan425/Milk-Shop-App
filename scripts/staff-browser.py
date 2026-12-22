"""Synthetic Chrome tests. Never print browser exceptions, URLs or inputs."""
import json, sys, time
from playwright.sync_api import sync_playwright

base = "http://localhost:3317/staff/"
stage = 0

def test(browser, data):
    global stage
    if not all(u["email"].endswith("@example.invalid") for u in data["users"]):
        raise ValueError()
    context = browser.new_context()
    context.route("**/*", lambda r: r.continue_() if r.request.url.startswith("http://localhost:3317/") else r.abort())
    context.on("response",lambda r: print("API status",r.status,flush=True) if "/api/staff-auth/" in r.url else None)
    page = context.new_page()
    page.set_default_timeout(45000)
    def go(path):
        if "#" in path: page.goto("about:blank")
        response = page.goto(base+path)
        page.locator("h1").wait_for()
        return response.status
    def form(email="", password="", confirm=None):
        if email: page.fill("[name=email]", email)
        if password: page.fill("#password", password)
        if confirm: page.fill("#confirmation", confirm)
        page.click("[type=submit]")
    def alert(text):
        page.get_by_role("alert").filter(has_text=text).first.wait_for()
    def inspect(label):
        for width,height in [(1440,900),(820,1024),(375,812)]:
            page.set_viewport_size(dict(width=width,height=height))
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
            if label in ("admin","employee","staff","search","dialog","invitations","audit"):
                page.screenshot(path=f".tools/run-1-preview/{label}-{width}.png",full_page=True,mask_color="#dbe7ed",mask=[page.locator("input, article strong, article div:first-child small, dialog p:first-of-type")])
            if width != 820:
                page.screenshot(path=f".tools/{label}-{width}.png",full_page=True)
    stage=1
    go("dashboard")
    page.wait_for_url(base+"login")
    page.wait_for_selector("[name=email]")
    inspect("login")
    page.keyboard.press("Tab")
    assert page.evaluate("document.activeElement.name==='email'")
    form()
    assert page.locator("input:invalid").count()==2
    form("invalid","bad")
    assert page.locator("input:invalid").count()==1
    page.evaluate("async()=>{await fetch('/api/staff-auth/get-session')}")
    stage=2
    a,e,d=data["users"][:3]
    page.route("**/sign-in/email",lambda r:r.abort(),times=1)
    form(e["email"],e["password"])
    alert("connect")
    for user,pw in [(e,a["password"]),(d,d["password"])]:
        form(user["email"],pw)
        alert("Unable to sign in")
        page.wait_for_selector("fieldset:not([disabled])")
    stage=3
    form(a["email"],a["password"])
    page.wait_for_url(base+"dashboard")
    page.get_by_text("Administrator",exact=True).wait_for()
    page.set_viewport_size(dict(width=1440,height=900))
    page.locator("nav").get_by_text("Issue refund").wait_for()
    inspect("admin")
    page.set_viewport_size(dict(width=1440,height=900))
    def visit(title):
        start=time.monotonic()
        page.locator("nav").get_by_text(title,exact=True).click()
        page.get_by_role("heading",name=title,exact=True).wait_for()
        print("Navigation",title,round((time.monotonic()-start)*1000),flush=True)
    def timing(response):
        if "/api/staff-office?" in response.url or response.url.endswith("/get-session"):
            print("Office ms" if "staff-office" in response.url else "Session ms",round(response.request.timing["responseStart"]),flush=True)
    page.on("response",timing)
    session_calls=[]
    page.on("request",lambda req: session_calls.append(1) if req.url.endswith("/get-session") else None)
    page.evaluate("()=>{window.dispatchEvent(new Event('focus'));window.dispatchEvent(new Event('focus'))}")
    page.wait_for_timeout(5000)
    print("Focus calls",len(session_calls),flush=True)
    for _ in range(2):
        visit("Staff management")
        page.locator("article").first.wait_for()
        visit("Dashboard")
    visit("Staff management")
    page.locator("article").first.wait_for()
    inspect("staff")
    page.get_by_role("searchbox").fill("employee")
    page.get_by_role("searchbox").press("Enter")
    page.wait_for_function("document.querySelectorAll('article').length===1")
    inspect("search")
    page.get_by_role("button",name="Deactivate",exact=True).click()
    page.locator("dialog").wait_for()
    inspect("dialog")
    page.keyboard.press("Escape")
    page.get_by_role("button",name="Invitations").click()
    page.get_by_text("Pending",exact=True).first.wait_for()
    inspect("invitations")
    page.set_viewport_size(dict(width=1440,height=900))
    visit("Audit history")
    page.locator("article").first.wait_for()
    inspect("audit")
    page.set_viewport_size(dict(width=1440,height=900))
    visit("Dashboard")
    page.reload()
    page.get_by_text("Administrator",exact=True).wait_for()
    tab=context.new_page()
    tab.set_default_timeout(45000)
    tab.goto(base+"dashboard")
    tab.get_by_text("Administrator",exact=True).wait_for()
    page.evaluate("()=>{const now=Date.now.bind(Date);Date.now=()=>now()+55*60000}")
    alert("Save your work")
    inspect("warning")
    page.get_by_text("Sign out",exact=True).click()
    tab.wait_for_url(base+"login")
    page.close()
    page=tab
    stage=4
    form(e["email"],e["password"])
    page.wait_for_url(base+"dashboard")
    page.get_by_text("Employee",exact=True).wait_for()
    for label in ["Issue refund","Today's attendance","Edit customer","Today's Collections","Correct payment"]:
        assert not page.get_by_text(label,exact=True).count()
    page.locator("section").get_by_text("View or print customer statement").wait_for()
    inspect("employee")
    page.get_by_text("Menu",exact=True).click()
    page.locator("nav").wait_for()
    assert go("dashboard/reports.individual")==200
    assert go("dashboard/attendance.today")==403
    assert go("dashboard/refunds.issue")==403
    page.get_by_text("Access denied",exact=True).wait_for()
    last_login = time.monotonic()
    stage=5
    pw=data["new"]
    for i,item in enumerate(data["invites"]):
        go("invite#"+item["token"])
        page.wait_for_selector("[name=name]")
        assert "#" not in page.url
        if i==0: inspect("invite")
        page.fill("[name=name]","Synthetic")
        if i==0:
            form(item["email"],pw,a["password"])
            alert("do not match")
        form(item["email"],pw,pw)
        if i==0: page.get_by_text("Account ready",exact=False).wait_for()
        else: alert("expired")
    stage=6
    go("forgot")
    page.wait_for_selector("[name=email]")
    inspect("forgot")
    form(e["email"])
    alert("unavailable")
    go("reset#"+"z"*24)
    page.wait_for_selector("#password")
    inspect("reset")
    form("",pw,pw)
    alert("expired")
    stage=7
    go("reset#"+data["reset"])
    form("",pw,pw)
    page.get_by_text("Password updated",exact=False).wait_for()
    go("dashboard")
    page.wait_for_url(base+"login")
    # Setup and browser traffic share the five-sign-in window on loopback.
    time.sleep(max(0, 62 - (time.monotonic() - last_login)))
    form(e["email"],pw)
    page.wait_for_url(base+"dashboard")
    page.get_by_text("Employee",exact=True).wait_for()
    context.close()

try:
    with sync_playwright() as p:
        browser=p.chromium.launch(channel="chrome",headless=True,args=["--host-resolver-rules=MAP localhost 127.0.0.1","--disable-background-networking","--no-proxy-server"])
        test(browser,json.load(sys.stdin))
        browser.close()
except Exception as err:
    import traceback
    print("Browser stage",stage,"line",traceback.extract_tb(err.__traceback__)[1].lineno,type(err).__name__)
    sys.exit(1)
