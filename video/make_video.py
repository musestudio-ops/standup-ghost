#!/usr/bin/env python3
"""Render the Standup Ghost demo video: PIL frames -> ffmpeg MP4 (1280x720)."""
import os, subprocess, textwrap
from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720
BG = (13, 17, 23)
CARD = (22, 27, 34)
INK = (230, 237, 243)
MUTED = (139, 148, 158)
TEAL = (45, 212, 191)
BLUE = (88, 166, 255)
AMBER = (245, 197, 66)
RED = (248, 113, 113)
GREEN = (74, 222, 128)

def font(size, bold=False):
    names = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
    ]
    for n in names:
        if os.path.exists(n):
            return ImageFont.truetype(n, size)
    return ImageFont.load_default()

def mono(size):
    p = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
    return ImageFont.truetype(p, size) if os.path.exists(p) else font(size)

def base():
    img = Image.new("RGB", (W, H), BG)
    return img, ImageDraw.Draw(img)

def wrap(d, text, f, max_w):
    lines = []
    for para in text.split("\n"):
        lines.extend(textwrap.wrap(para, width=200) if para else [""])
        # re-wrap by pixel width
        out = []
        for ln in lines[-1:]:
            out.append(ln)
        lines = lines[:-1] + out
    # pixel-accurate wrap
    final = []
    for para in text.split("\n"):
        if not para:
            final.append("")
            continue
        words, cur = para.split(), ""
        for w in words:
            t = f"{cur} {w}".strip()
            if d.textlength(t, font=f) <= max_w:
                cur = t
            else:
                final.append(cur); cur = w
        final.append(cur)
    return final

def caption(d, text):
    f = font(30, bold=True)
    lines = wrap(d, text, f, W - 160)
    box_h = 30 + len(lines) * 40
    d.rounded_rectangle([60, H - box_h - 30, W - 60, H - 30], 16, fill=(0, 0, 0), outline=TEAL, width=2)
    y = H - box_h - 12
    for ln in lines:
        w = d.textlength(ln, font=f)
        d.text(((W - w) / 2, y), ln, font=f, fill=INK)
        y += 40

def title_scene():
    img, d = base()
    # ghost: simple rounded blob + eyes
    cx, cy = W // 2, 250
    d.rounded_rectangle([cx - 90, cy - 110, cx + 90, cy + 90], 90, fill=INK)
    for dx in (-35, 35):
        d.ellipse([cx + dx - 12, cy - 45, cx + dx + 12, cy - 15], fill=BG)
    d.arc([cx - 25, cy - 5, cx + 25, cy + 35], 10, 170, fill=BG, width=5)
    t = "Standup Ghost"
    f = font(84, bold=True)
    d.text(((W - d.textlength(t, font=f)) / 2, 420), t, font=f, fill=INK)
    s = "Your standup writes itself"
    f2 = font(36)
    d.text(((W - d.textlength(s, font=f2)) / 2, 530), s, font=f2, fill=TEAL)
    s2 = "Rovo agent + MCP tools for Jira · Codegeist 2026"
    f3 = font(26)
    d.text(((W - d.textlength(s2, font=f3)) / 2, 585), s2, font=f3, fill=MUTED)
    return img

def text_scene(heading, body_lines, cap, accent=TEAL, mono_body=False, heading_color=INK):
    img, d = base()
    d.text((80, 60), heading, font=font(44, bold=True), fill=heading_color)
    d.rectangle([80, 125, 240, 131], fill=accent)
    y = 165
    for ln in body_lines:
        if isinstance(ln, tuple):
            txt, color, bold = ln
        else:
            txt, color, bold = ln, INK, False
        f = mono(26) if mono_body else font(30, bold=bold)
        for wln in wrap(d, txt, f, W - 200):
            d.text((100, y), wln, font=f, fill=color)
            y += 42
        y += 6
    caption(d, cap)
    return img

def chat_scene(cap):
    img, d = base()
    d.text((80, 50), "Rovo · Standup Ghost", font=font(40, bold=True), fill=INK)
    d.rounded_rectangle([80, 120, 780, 200], 18, fill=CARD, outline=BLUE, width=2)
    d.text((105, 145), "You:  Draft today's standup for my team", font=font(28), fill=INK)
    d.rounded_rectangle([380, 222, 1200, 540], 18, fill=(17, 34, 40), outline=TEAL, width=2)
    lines = [
        ("Standup Ghost", TEAL, True),
        ("Done recently", GREEN, True),
        ("• APP-1: Fix checkout crash [Done]", INK, False),
        ("In progress", BLUE, True),
        ("• APP-3: Search ranking v2 [In Progress] — Ravi", INK, False),
        ("Blocked", RED, True),
        ("• APP-4: Payment webhook retries [Blocked]", INK, False),
        ("Needs a nudge: APP-5 untouched for 7d (Ravi).", AMBER, True),
    ]
    y = 244
    for txt, color, bold in lines:
        d.text((410, y), txt, font=font(27, bold=bold), fill=color)
        y += 37
    caption(d, cap)
    return img

def page_scene(cap):
    img, d = base()
    d.text((80, 50), "Jira · Apps → Standup Ghost", font=font(40, bold=True), fill=INK)
    stats = [("Done (24h)", "1", GREEN), ("In progress", "1", BLUE), ("Blocked", "2", RED), ("Stale", "2", AMBER)]
    x = 80
    for label, val, color in stats:
        d.rounded_rectangle([x, 140, x + 265, 300], 16, fill=CARD, outline=color, width=3)
        d.text((x + 30, 165), val, font=font(64, bold=True), fill=INK)
        d.text((x + 30, 245), label, font=font(26), fill=color)
        x += 290
    rows = [
        ("Asha", INK, True),
        ("APP-1: Fix checkout crash [Done]", MUTED, False),
        ("APP-4: Payment webhook retries [Blocked]", MUTED, False),
        ("Ravi", INK, True),
        ("APP-3: Search ranking v2 [In Progress]", MUTED, False),
        ("APP-5: Onboarding emails — untouched for 7d", AMBER, False),
    ]
    y = 350
    for txt, color, bold in rows:
        d.text((100, y), txt, font=font(28, bold=bold), fill=color)
        y += 42
    caption(d, cap)
    return img

SCENES = [
    (title_scene(), 8),
    (text_scene("The problem", [
        "09:30. Fifteen minutes of people reconstructing yesterday from memory.",
        "The finished ticket gets forgotten. The stuck ticket stays silent.",
        ("Jira already knows all of it. Standup Ghost reads the record.", TEAL, True),
    ], "Every standup starts with recall. Jira already knows — Standup Ghost reads the record."), 12),
    (text_scene("Install — one command", [
        "$ SITE=your-site.atlassian.net bash deploy.sh",
        "==> Running unit tests … 5 passing",
        "==> Deploying to production … done",
        "==> Installing on your-site (Jira) … done",
        ("Or use the installation link. Free developer sites work.", TEAL, True),
    ], "Install is one command: register, deploy, install.", mono_body=True), 15),
    (chat_scene("Ask the Standup Ghost agent in Rovo. Done, In progress, Blocked — grouped by person, issue keys on every line."), 30),
    (text_scene("The nudge humans forget", [
        "Stale = open and untouched for 3+ days. Oldest first.",
        ("APP-5: Onboarding emails — Ravi, untouched for 7d", AMBER, True),
        ("APP-6: Legacy export — Asha, untouched for 4d", AMBER, True),
        "Every standup ends with the stale count and the oldest ticket.",
    ], "Then the part humans forget: tickets going stale. The ghost ends every standup with the nudge."), 20),
    (text_scene("Posting stays human-confirmed", [
        "You:  Post that draft on APP-1",
        "Ghost:  Posting to APP-1 — confirm?",
        "You:  Confirm",
        ("✓ Comment posted on APP-1", GREEN, True),
        "The agent never writes to Jira unprompted. Read actions and the one write action are separate by design.",
    ], "Posting is human-confirmed. The agent never writes to Jira unprompted."), 20),
    (page_scene("Prefer a board? The Jira global page shows the same digest at a glance — counters, per-person breakdown, nudge list."), 20),
    (text_scene("Bonus: MCP tools", [
        "tools/call  get-standup-digest  {\"projectKey\": \"APP\"}",
        "→ { counts: { doneRecently: 1, inProgress: 1, blocked: 2, stale: 2 }, … }",
        "tools/call  find-stale-tickets  {\"staleDays\": 3}",
        "→ APP-5 (7d, Ravi) · APP-6 (4d, Asha)",
        ("Endpoint: https://mcp.atlassian.com/forge/<appId>", TEAL, True),
        "Same tools in Rovo Studio and any MCP client.",
    ], "Bonus: the same actions are MCP tools. Any MCP client can pull standup state as data.", mono_body=True), 30),
    (text_scene("Under the hood", [
        "One pure digest engine → Rovo agent · MCP tools · global page · daily snapshot",
        "One JQL sweep sees fresh activity AND quiet tickets",
        ("$ npm test", GREEN, True),
        ("✔ digest buckets issues correctly", GREEN, False),
        ("✔ stale threshold is respected", GREEN, False),
        ("✔ standup text contains keys, sections, and the nudge", GREEN, False),
        ("✔ empty board still produces a sane draft", GREEN, False),
        ("✔ textToAdf produces a valid doc — 5 passing", GREEN, False),
    ], "One tested engine behind every surface. No external egress; data stays in Atlassian Cloud.", mono_body=True), 20),
    (text_scene("Standup Ghost", [
        "github.com/musestudio-ops/standup-ghost",
        "MIT · Codegeist 2026 · Apps for Business Teams",
        ("The ghost works overnight. The team just shows up.", TEAL, True),
    ], "Standup Ghost. The ghost works overnight; the team just shows up."), 10),
]

def main():
    out_dir = os.path.join(os.path.dirname(__file__), "frames")
    os.makedirs(out_dir, exist_ok=True)
    list_path = os.path.join(out_dir, "list.txt")
    with open(list_path, "w") as lf:
        for i, (img, dur) in enumerate(SCENES):
            p = os.path.join(out_dir, f"scene-{i:02d}.png")
            img.save(p)
            lf.write(f"file '{p}'\nduration {dur}\n")
        lf.write(f"file '{os.path.join(out_dir, f'scene-{len(SCENES)-1:02d}.png')}'\n")
    out = os.path.join(os.path.dirname(__file__), "..", "standup-ghost-demo.mp4")
    subprocess.run([
        "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", list_path,
        "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-r", "30", out,
    ], check=True, capture_output=True)
    probe = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration,size",
                            "-of", "default=noprint_wrappers=1", out], capture_output=True, text=True)
    print(probe.stdout)
    print("Wrote", out)

if __name__ == "__main__":
    main()
