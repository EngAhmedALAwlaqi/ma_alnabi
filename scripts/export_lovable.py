# -*- coding: utf-8 -*-
"""يبني نسخة الويب من التطبيق ويضعها في مشروع Lovable (public/app) بدون أي كريدت.

الاستخدام (من مجلد FirstReactNative):
    python -X utf8 scripts/export_lovable.py [مسار مشروع Lovable]

ثم في مشروع Lovable: git add -A && git commit && git push، وبعدها Publish ← Update في Lovable.
"""
import os
import shutil
import subprocess
import sys
import tempfile

APP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOVABLE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(APP), "daily-hadith-reading-journey")
DEST = os.path.join(LOVABLE, "public", "app")

# على الشاشات العريضة يظهر التطبيق بعرض جوال في المنتصف بدل أن يتمدد على الشاشة كلها
FRAME_CSS = """
    <meta name="description" content="مع النبي ﷺ — رفيقك اليومي في هدي الحبيب ﷺ: رياض الصالحين، درب السيرة، الأذكار والسنن، بمصادر موثقة." />
    <meta name="theme-color" content="#faf7f2" />
    <style id="phone-frame">
      html, body { background: #faf7f2; }
      @media (prefers-color-scheme: dark) { html, body { background: #131211; } }
      @media (min-width: 640px) {
        html, body { background: #eee5d7; }
        #root { max-width: 440px; margin: 0 auto; box-shadow: 0 0 0 1px #e2d4bf, 0 20px 60px rgba(53, 30, 8, 0.18); }
      }
      @media (min-width: 640px) and (prefers-color-scheme: dark) {
        html, body { background: #0b0a09; }
        #root { box-shadow: 0 0 0 1px #2f2d29, 0 20px 60px rgba(0, 0, 0, 0.6); }
      }
    </style>
"""


def main():
    if not os.path.isdir(os.path.join(LOVABLE, ".git")):
        sys.exit(f"لم أجد مشروع Lovable في: {LOVABLE}")
    out = tempfile.mkdtemp(prefix="maalnabi-web-")
    env = dict(os.environ, WEB_BASE_URL="/app", MSYS_NO_PATHCONV="1")
    npx = "npx.cmd" if os.name == "nt" else "npx"
    subprocess.run([npx, "expo", "export", "--platform", "web", "--output-dir", out], cwd=APP, env=env, check=True)

    index = os.path.join(out, "index.html")
    html = open(index, encoding="utf-8").read()
    if 'src="/app/_expo/' not in html:
        sys.exit("المسارات ليست تحت /app — تأكد أن app.config.js يقرأ WEB_BASE_URL")
    html = html.replace('<html lang="en">', '<html lang="ar">', 1).replace("</head>", FRAME_CSS + "</head>", 1)
    open(index, "w", encoding="utf-8").write(html)

    if os.path.isdir(DEST):
        shutil.rmtree(DEST)
    shutil.copytree(out, DEST)
    shutil.rmtree(out, ignore_errors=True)
    print("تم:", DEST)


if __name__ == "__main__":
    main()
