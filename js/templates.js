/* Sketchlane Studio — starter design + templates.
   Each template returns a fresh document in the open "sketchlane" JSON format
   (see docs/design-format.md). IDs are regenerated on load by app.js. */
(function () {
  "use strict";
  var n = 0;
  function el(type, name, x, y, width, height, extra) {
    var base = {
      id: "tpl-" + (++n), type: type, name: name, x: x, y: y,
      width: width, height: height, fill: "#ffffff", stroke: "#111827",
      strokeWidth: 0, opacity: 1, radius: 0, text: "", fontSize: 16,
      fontWeight: 400, visible: true, locked: false, src: ""
    };
    if (extra) for (var k in extra) base[k] = extra[k];
    return base;
  }
  function doc(name, background, elements) {
    return { format: "sketchlane", version: 1, name: name, canvas: { background: background }, elements: elements };
  }

  function starter() {
    n = 0;
    return doc("Welcome to Sketchlane", "#dfe5ec", [
      el("frame", "Landing frame", 0, 0, 960, 600, { fill: "#0f172a", radius: 20 }),
      el("circle", "Glow", 700, -180, 420, 420, { fill: "#164e63" }),
      el("circle", "Glow small", -90, 430, 260, 260, { fill: "#1e293b" }),
      el("text", "Logo", 48, 34, 240, 32, { text: "◆ Sketchlane", fontSize: 22, fontWeight: 800, fill: "#ffffff" }),
      el("text", "Nav", 560, 40, 352, 26, { text: "Templates    Skills    Export    GitHub", fontSize: 15, fill: "#94a3b8" }),
      el("rect", "Eyebrow pill", 48, 116, 252, 32, { fill: "#0c2d3f", radius: 16 }),
      el("text", "Eyebrow", 66, 123, 230, 20, { text: "●  LOCAL-FIRST · OPEN SOURCE", fontSize: 12, fontWeight: 700, fill: "#38bdf8" }),
      el("text", "Headline", 48, 166, 540, 128, { text: "Design in your browser.\nOwn your files.", fontSize: 48, fontWeight: 800, fill: "#ffffff" }),
      el("text", "Subcopy", 48, 308, 500, 66, { text: "No account, no upload, no subscription. Sketch a screen or social post, drop in an image, align it in one click — then export open JSON, SVG or PNG.", fontSize: 17, fill: "#cbd5e1" }),
      el("rect", "Primary button", 48, 398, 196, 54, { fill: "#38bdf8", radius: 14 }),
      el("text", "Button label", 48, 414, 196, 26, { text: "Start designing", fontSize: 16, fontWeight: 700, fill: "#082f49" }),
      el("rect", "Secondary button", 260, 398, 176, 54, { fill: "#1e293b", stroke: "#334155", strokeWidth: 1, radius: 14 }),
      el("text", "Secondary label", 260, 414, 176, 26, { text: "Browse templates", fontSize: 15, fontWeight: 600, fill: "#e2e8f0" }),
      el("text", "Hint", 48, 482, 520, 24, { text: "Try it: drop an image here, press Ctrl+C / Ctrl+V, then align it from Properties.", fontSize: 14, fill: "#7dd3fc" }),
      el("rect", "Preview card", 616, 150, 296, 330, { fill: "#ffffff", radius: 20 }),
      el("rect", "Preview header", 616, 150, 296, 52, { fill: "#f1f5f9", radius: 20 }),
      el("circle", "Dot red", 640, 168, 14, 14, { fill: "#f87171" }),
      el("circle", "Dot amber", 664, 168, 14, 14, { fill: "#fbbf24" }),
      el("circle", "Dot green", 688, 168, 14, 14, { fill: "#34d399" }),
      el("text", "Preview title", 640, 224, 240, 30, { text: "Weekly signups", fontSize: 19, fontWeight: 700, fill: "#111827" }),
      el("text", "Preview value", 640, 258, 180, 52, { text: "12,480", fontSize: 40, fontWeight: 800, fill: "#0284c7" }),
      el("rect", "Bar 1", 648, 392, 34, 52, { fill: "#bae6fd", radius: 7 }),
      el("rect", "Bar 2", 696, 368, 34, 76, { fill: "#7dd3fc", radius: 7 }),
      el("rect", "Bar 3", 744, 344, 34, 100, { fill: "#38bdf8", radius: 7 }),
      el("rect", "Bar 4", 792, 318, 34, 126, { fill: "#f59e0b", radius: 7 }),
      el("rect", "Bar 5", 840, 332, 34, 112, { fill: "#0284c7", radius: 7 }),
      el("line", "Chart baseline", 640, 446, 248, 3, { fill: "#e2e8f0", stroke: "#e2e8f0", strokeWidth: 3 })
    ]);
  }

  function mobile() {
    n = 0;
    return doc("Mobile app screen", "#dfe5ec", [
      el("frame", "Phone screen", 0, 0, 390, 844, { fill: "#ffffff", radius: 36 }),
      el("text", "Status time", 28, 22, 80, 24, { text: "9:41", fontSize: 15, fontWeight: 700, fill: "#111827" }),
      el("text", "Greeting", 28, 72, 320, 76, { text: "Good morning,\nAlex", fontSize: 30, fontWeight: 800, fill: "#111827" }),
      el("rect", "Search bar", 28, 168, 334, 50, { fill: "#f1f5f9", radius: 14 }),
      el("text", "Search hint", 48, 182, 280, 24, { text: "Search projects…", fontSize: 15, fill: "#94a3b8" }),
      el("rect", "Hero card", 28, 242, 334, 180, { fill: "#111827", radius: 20 }),
      el("text", "Hero title", 52, 270, 280, 64, { text: "Weekly progress", fontSize: 24, fontWeight: 700, fill: "#ffffff" }),
      el("text", "Hero value", 52, 330, 200, 56, { text: "82%", fontSize: 44, fontWeight: 800, fill: "#38bdf8" }),
      el("rect", "Progress track", 52, 392, 286, 8, { fill: "#334155", radius: 4 }),
      el("rect", "Progress fill", 52, 392, 235, 8, { fill: "#38bdf8", radius: 4 }),
      el("text", "Section title", 28, 456, 240, 30, { text: "Recent projects", fontSize: 19, fontWeight: 700, fill: "#111827" }),
      el("rect", "Project row 1", 28, 500, 334, 76, { fill: "#f8fafc", stroke: "#e2e8f0", strokeWidth: 1, radius: 16 }),
      el("circle", "Project dot 1", 48, 522, 32, 32, { fill: "#38bdf8" }),
      el("text", "Project name 1", 96, 518, 220, 26, { text: "Brand refresh", fontSize: 16, fontWeight: 600, fill: "#111827" }),
      el("text", "Project meta 1", 96, 546, 220, 22, { text: "Edited 2h ago", fontSize: 13, fill: "#64748b" }),
      el("rect", "Project row 2", 28, 592, 334, 76, { fill: "#f8fafc", stroke: "#e2e8f0", strokeWidth: 1, radius: 16 }),
      el("circle", "Project dot 2", 48, 614, 32, 32, { fill: "#f59e0b" }),
      el("text", "Project name 2", 96, 610, 220, 26, { text: "Landing page", fontSize: 16, fontWeight: 600, fill: "#111827" }),
      el("text", "Project meta 2", 96, 638, 220, 22, { text: "Edited yesterday", fontSize: 13, fill: "#64748b" }),
      el("rect", "CTA button", 28, 716, 334, 56, { fill: "#38bdf8", radius: 16 }),
      el("text", "CTA label", 28, 732, 334, 28, { text: "New project", fontSize: 17, fontWeight: 700, fill: "#082f49" })
    ]);
  }

  function landing() {
    n = 0;
    return doc("Landing page hero", "#dfe5ec", [
      el("frame", "Desktop hero", 0, 0, 1280, 720, { fill: "#ffffff" }),
      el("text", "Logo", 64, 36, 200, 32, { text: "◆ Northwind", fontSize: 22, fontWeight: 800, fill: "#111827" }),
      el("text", "Nav", 760, 40, 420, 28, { text: "Product    Pricing    Docs    Sign in", fontSize: 16, fill: "#475569" }),
      el("rect", "Eyebrow pill", 64, 150, 230, 34, { fill: "#e0f2fe", radius: 17 }),
      el("text", "Eyebrow", 84, 157, 200, 22, { text: "NEW · VERSION 2.0", fontSize: 13, fontWeight: 700, fill: "#0369a1" }),
      el("text", "Headline", 64, 206, 640, 150, { text: "Ship calmer\nsoftware, faster.", fontSize: 58, fontWeight: 800, fill: "#111827" }),
      el("text", "Subcopy", 64, 378, 540, 80, { text: "Northwind turns scattered tasks into one clear plan your whole team can see — no status meetings required.", fontSize: 19, fill: "#475569" }),
      el("rect", "Primary CTA", 64, 486, 210, 56, { fill: "#111827", radius: 12 }),
      el("text", "Primary CTA label", 64, 502, 210, 28, { text: "Start free", fontSize: 17, fontWeight: 700, fill: "#ffffff" }),
      el("rect", "Secondary CTA", 292, 486, 210, 56, { fill: "#ffffff", stroke: "#cbd5e1", strokeWidth: 1, radius: 12 }),
      el("text", "Secondary CTA label", 292, 502, 210, 28, { text: "Watch demo", fontSize: 17, fontWeight: 600, fill: "#111827" }),
      el("rect", "Product shot", 760, 170, 456, 380, { fill: "#111827", radius: 20 }),
      el("circle", "Shot dot", 792, 202, 14, 14, { fill: "#f87171" }),
      el("circle", "Shot dot 2", 818, 202, 14, 14, { fill: "#fbbf24" }),
      el("circle", "Shot dot 3", 844, 202, 14, 14, { fill: "#34d399" }),
      el("rect", "Shot chart bar 1", 800, 430, 52, 80, { fill: "#38bdf8", radius: 8 }),
      el("rect", "Shot chart bar 2", 872, 390, 52, 120, { fill: "#38bdf8", radius: 8 }),
      el("rect", "Shot chart bar 3", 944, 340, 52, 170, { fill: "#f59e0b", radius: 8 }),
      el("rect", "Shot chart bar 4", 1016, 290, 52, 220, { fill: "#38bdf8", radius: 8 }),
      el("text", "Social proof", 64, 610, 700, 28, { text: "Trusted by product teams at Acme, Globex and Initech", fontSize: 15, fill: "#94a3b8" })
    ]);
  }

  function instagram() {
    n = 0;
    return doc("Instagram post", "#dfe5ec", [
      el("frame", "Post 1080×1080", 0, 0, 1080, 1080, { fill: "#111827" }),
      el("circle", "Glow circle", 720, -140, 520, 520, { fill: "#164e63" }),
      el("circle", "Accent dot", 120, 150, 26, 26, { fill: "#f59e0b" }),
      el("text", "Kicker", 168, 148, 500, 34, { text: "OPEN SOURCE", fontSize: 26, fontWeight: 700, fill: "#38bdf8" }),
      el("text", "Headline", 120, 300, 860, 330, { text: "Your design\ntool should\nnot own\nyour files.", fontSize: 96, fontWeight: 800, fill: "#ffffff" }),
      el("line", "Divider", 120, 740, 180, 6, { fill: "#f59e0b", stroke: "#f59e0b", strokeWidth: 6 }),
      el("text", "Subcopy", 120, 786, 800, 90, { text: "Local-first editing. Open JSON format. Export anywhere.", fontSize: 34, fill: "#cbd5e1" }),
      el("text", "Handle", 120, 960, 500, 36, { text: "@yourhandle", fontSize: 28, fontWeight: 600, fill: "#94a3b8" })
    ]);
  }


  function youtube() {
    n = 0;
    return doc("YouTube thumbnail", "#dfe5ec", [
      el("frame", "Thumbnail 1280×720", 0, 0, 1280, 720, { fill: "#111827" }),
      el("circle", "Glow", 880, -220, 620, 620, { fill: "#7f1d1d" }),
      el("rect", "Accent bar", 0, 664, 1280, 56, { fill: "#dc2626" }),
      el("text", "Kicker", 72, 72, 520, 40, { text: "NEW VIDEO", fontSize: 30, fontWeight: 800, fill: "#fbbf24" }),
      el("text", "Headline", 72, 140, 820, 300, { text: "I built an app\nin one weekend", fontSize: 96, fontWeight: 800, fill: "#ffffff" }),
      el("text", "Subcopy", 72, 472, 720, 80, { text: "Full build, honest mistakes, and what I would do differently.", fontSize: 34, fill: "#cbd5e1" }),
      el("circle", "Play button", 980, 250, 180, 180, { fill: "#dc2626" }),
      el("text", "Play icon", 980, 292, 180, 90, { text: "▶", fontSize: 76, fontWeight: 800, fill: "#ffffff" }),
      el("text", "Bar label", 72, 678, 900, 32, { text: "WATCH THE FULL BUILD  →", fontSize: 26, fontWeight: 800, fill: "#ffffff" })
    ]);
  }

  function linkedin() {
    n = 0;
    return doc("LinkedIn banner", "#dfe5ec", [
      el("frame", "Banner 1584×396", 0, 0, 1584, 396, { fill: "#0f172a" }),
      el("circle", "Glow", 1180, -260, 560, 560, { fill: "#164e63" }),
      el("rect", "Accent bar", 0, 384, 1584, 12, { fill: "#38bdf8" }),
      el("text", "Name", 560, 92, 900, 84, { text: "Your Name", fontSize: 68, fontWeight: 800, fill: "#ffffff" }),
      el("text", "Role", 564, 192, 900, 44, { text: "Full Stack AI Engineer · I build automations & AI products", fontSize: 30, fontWeight: 600, fill: "#7dd3fc" }),
      el("text", "Detail", 564, 256, 900, 38, { text: "Open to freelance projects  ·  yoursite.example", fontSize: 24, fill: "#94a3b8" }),
      el("text", "Note", 64, 330, 420, 28, { text: "← profile photo sits here", fontSize: 20, fill: "#64748b" })
    ]);
  }

  function pricing() {
    n = 0;
    function card(x, title, price, features, dark) {
      var fg = dark ? "#ffffff" : "#111827", sub = dark ? "#cbd5e1" : "#475569";
      return [
        el("rect", title + " card", x, 210, 320, 460, { fill: dark ? "#111827" : "#ffffff", stroke: "#e2e8f0", strokeWidth: dark ? 0 : 1, radius: 24 }),
        el("text", title + " name", x + 36, 248, 248, 34, { text: title, fontSize: 24, fontWeight: 800, fill: fg }),
        el("text", title + " price", x + 36, 296, 248, 64, { text: price, fontSize: 48, fontWeight: 800, fill: dark ? "#38bdf8" : "#0284c7" }),
        el("text", title + " features", x + 36, 386, 248, 150, { text: features, fontSize: 18, fill: sub }),
        el("rect", title + " button", x + 36, 572, 248, 54, { fill: dark ? "#38bdf8" : "#111827", radius: 14 }),
        el("text", title + " button label", x + 36, 587, 248, 26, { text: "Choose " + title, fontSize: 16, fontWeight: 700, fill: dark ? "#082f49" : "#ffffff" })
      ];
    }
    var els = [
      el("frame", "Pricing 1200×800", 0, 0, 1200, 800, { fill: "#f8fafc" }),
      el("text", "Headline", 200, 56, 800, 62, { text: "Simple, honest pricing", fontSize: 48, fontWeight: 800, fill: "#111827" }),
      el("text", "Subcopy", 300, 130, 600, 34, { text: "Start free. Upgrade when it pays for itself.", fontSize: 20, fill: "#64748b" })
    ];
    els = els.concat(card(70, "Starter", "$0", "✓ 3 projects\n✓ Core templates\n✓ JSON + PNG export", false));
    els = els.concat(card(440, "Pro", "$12/mo", "✓ Unlimited projects\n✓ All templates\n✓ Priority support", true));
    els = els.concat(card(810, "Team", "$29/mo", "✓ Shared workspace\n✓ Roles & comments\n✓ Admin controls", false));
    return doc("Pricing cards", "#dfe5ec", els);
  }

  function blank() {
    n = 0;
    return doc("Untitled design", "#e8eaed", [
      el("frame", "Frame", 0, 0, 800, 600, { fill: "#ffffff", radius: 8 })
    ]);
  }

  window.SKETCHLANE_TEMPLATES = { starter: starter, mobile: mobile, landing: landing, instagram: instagram, youtube: youtube, linkedin: linkedin, pricing: pricing, blank: blank };
})();
