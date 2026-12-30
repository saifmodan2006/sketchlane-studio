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
      fontWeight: 400, visible: true, locked: false
    };
    if (extra) for (var k in extra) base[k] = extra[k];
    return base;
  }
  function doc(name, background, elements) {
    return { format: "sketchlane", version: 1, name: name, canvas: { background: background }, elements: elements };
  }

  function starter() {
    n = 0;
    return doc("Welcome to Sketchlane", "#e8eaed", [
      el("frame", "Welcome frame", 0, 0, 720, 480, { fill: "#ffffff", radius: 16 }),
      el("rect", "Accent bar", 0, 0, 720, 10, { fill: "#38bdf8" }),
      el("text", "Headline", 48, 56, 620, 110, { text: "Design in your browser.\nOwn your files.", fontSize: 44, fontWeight: 800, fill: "#111827" }),
      el("text", "Subcopy", 48, 186, 560, 72, { text: "Sketchlane Studio is a local-first, open-source design editor. No account, no upload — your work autosaves on this device and exports as open JSON, SVG or PNG.", fontSize: 17, fill: "#475569" }),
      el("rect", "Primary button", 48, 286, 190, 52, { fill: "#111827", radius: 12 }),
      el("text", "Button label", 48, 300, 190, 28, { text: "Start designing", fontSize: 16, fontWeight: 700, fill: "#ffffff" }),
      el("circle", "Sun", 560, 300, 96, 96, { fill: "#f59e0b" }),
      el("rect", "Card", 48, 378, 300, 64, { fill: "#f1f5f9", radius: 12 }),
      el("text", "Card text", 68, 394, 264, 40, { text: "Try it: press R, drag a rectangle, then Ctrl+S to export JSON.", fontSize: 14, fill: "#334155" })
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

  function blank() {
    n = 0;
    return doc("Untitled design", "#e8eaed", [
      el("frame", "Frame", 0, 0, 800, 600, { fill: "#ffffff", radius: 8 })
    ]);
  }

  window.SKETCHLANE_TEMPLATES = { starter: starter, mobile: mobile, landing: landing, instagram: instagram, blank: blank };
})();
