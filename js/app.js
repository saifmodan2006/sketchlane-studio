/* Sketchlane Studio v0.5.0 — local-first design editor.
   Vanilla JS, no dependencies. Document model = open "sketchlane" JSON format
   (docs/design-format.md), so AI agents and scripts can read/write designs. */
(function () {
  "use strict";

  var VERSION = "0.5.0";
  var STORAGE_KEY = "sketchlane-doc-v1";
  var CLIPBOARD_KEY = "sketchlane-clipboard-v1";
  var RECENT_KEY = "sketchlane-recent-colors-v1";
  var COMPONENTS_KEY = "sketchlane-components-v1";
  var MAX_IMAGE_PX = 1600;
  var PALETTE = ["#0f172a", "#475569", "#94a3b8", "#e2e8f0", "#ffffff", "#0284c7", "#38bdf8",
    "#4f46e5", "#9333ea", "#db2777", "#dc2626", "#f59e0b", "#16a34a", "#0d9488"];
  var layerClipboard = null, pasteCount = 0, replaceImageId = null;
  var showComments = true, activeCommentId = null;
  var $ = function (id) { return document.getElementById(id); };
  var viewport = $("viewport"), world = $("world"), layersEl = $("layers");
  var statusEl = $("status"), saveStateEl = $("save-state");

  var doc = null;
  var selectedIds = [];               // multi-select; last id is the primary
  var tool = "select";
  var view = { x: 60, y: 40, scale: 0.8 };
  var undoStack = [], redoStack = [];
  var spaceDown = false;
  var drag = null;
  var uidCounter = 0;
  var toastTimer = null;

  function uid() { return "el-" + Date.now().toString(36) + "-" + (++uidCounter); }
  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function byId(id) { return doc.elements.find(function (e) { return e.id === id; }) || null; }
  function primaryId() { return selectedIds.length ? selectedIds[selectedIds.length - 1] : null; }
  function selected() { var id = primaryId(); return id ? byId(id) : null; }
  function selEls() { return selectedIds.map(byId).filter(Boolean); }
  function isSelected(id) { return selectedIds.indexOf(id) >= 0; }
  function groupMembers(gid) {
    return gid ? doc.elements.filter(function (e) { return e.groupId === gid; }) : [];
  }
  /* Clicking a grouped layer selects the whole group (Alt-click = one member). */
  function expandIds(ids) {
    var out = [], seen = {};
    ids.forEach(function (id) {
      var e = byId(id); if (!e) return;
      var members = e.groupId ? groupMembers(e.groupId) : [e];
      members.forEach(function (m) { if (!seen[m.id]) { seen[m.id] = true; out.push(m.id); } });
    });
    return out;
  }
  function setSelection(ids, exact) {
    selectedIds = (exact ? ids : expandIds(ids)).filter(function (id) { return byId(id); });
  }
  function toggleSelection(id, exact) {
    var ids = exact ? [id] : expandIds([id]);
    if (ids.every(isSelected)) selectedIds = selectedIds.filter(function (x) { return ids.indexOf(x) < 0; });
    else ids.forEach(function (x) { if (!isSelected(x)) selectedIds.push(x); });
  }
  function groupName(gid) { return (doc.groups && doc.groups[gid]) || "Group"; }
  function pruneGroups() {
    Object.keys(doc.groups || {}).forEach(function (gid) {
      if (!groupMembers(gid).length) delete doc.groups[gid];
    });
  }
  function setStatus(msg) { statusEl.textContent = msg; }
  function toast(msg) {
    var el = $("toast");
    el.textContent = msg;
    el.hidden = false;
    requestAnimationFrame(function () { el.classList.add("show"); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
      setTimeout(function () { el.hidden = true; }, 220);
    }, 2600);
  }
  function icon(name) { return '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }

  /* ---------- document load / save ---------- */
  function normalize(raw) {
    if (!raw || !Array.isArray(raw.elements)) throw new Error("Not a Sketchlane design file.");
    return {
      format: "sketchlane", version: 1,
      name: typeof raw.name === "string" && raw.name ? raw.name : "Untitled design",
      canvas: { background: (raw.canvas && raw.canvas.background) || "#e8ecf2" },
      groups: (raw.groups && typeof raw.groups === "object" && !Array.isArray(raw.groups))
        ? Object.keys(raw.groups).reduce(function (acc, k) {
            if (typeof raw.groups[k] === "string") acc[k] = raw.groups[k];
            return acc;
          }, {})
        : {},
      comments: Array.isArray(raw.comments) ? raw.comments.filter(function (c) {
        return c && isFinite(+c.x) && isFinite(+c.y);
      }).map(function (c) {
        return {
          id: c.id || uid(), x: +c.x, y: +c.y,
          text: typeof c.text === "string" ? c.text : "",
          resolved: !!c.resolved,
          createdAt: typeof c.createdAt === "string" ? c.createdAt : ""
        };
      }) : [],
      elements: raw.elements.map(function (e) {
        return {
          id: e.id || uid(),
          type: ["frame", "rect", "circle", "line", "text", "image"].indexOf(e.type) >= 0 ? e.type : "rect",
          name: e.name || e.type || "Element",
          x: +e.x || 0, y: +e.y || 0,
          width: Math.max(1, +e.width || 100), height: Math.max(1, +e.height || 100),
          fill: e.fill || "#ffffff", stroke: e.stroke || "#111827",
          strokeWidth: +e.strokeWidth || 0,
          opacity: e.opacity == null ? 1 : Math.min(1, Math.max(0, +e.opacity)),
          radius: +e.radius || 0, text: e.text || "",
          fontSize: +e.fontSize || 16, fontWeight: +e.fontWeight || 400,
          textAlign: ["left", "center", "right"].indexOf(e.textAlign) >= 0 ? e.textAlign : "left",
          visible: e.visible !== false, locked: !!e.locked,
          groupId: typeof e.groupId === "string" ? e.groupId : "",
          src: (typeof e.src === "string" && /^data:image\//.test(e.src)) ? e.src : ""
        };
      })
    };
  }

  function loadDocument(raw, message) {
    doc = normalize(clone(raw));
    selectedIds = [];
    $("doc-name").value = doc.name;
    renderAll();
    fitToScreen();
    autosave();
    if (message) setStatus(message);
  }

  function autosave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
      saveStateEl.innerHTML = '<i class="save-dot"></i>Autosaved ' +
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (err) {
      saveStateEl.innerHTML = '<i class="save-dot" style="background:#dc2626"></i>Autosave full — export JSON';
      setStatus("Browser storage is full (large images?). Export JSON now so you do not lose work.");
    }
  }

  /* ---------- history ---------- */
  function pushHistory() {
    undoStack.push(JSON.stringify(doc));
    if (undoStack.length > 80) undoStack.shift();
    redoStack = [];
    syncHistoryButtons();
  }
  function restoreFrom(json, message) {
    doc = normalize(JSON.parse(json));
    setSelection(selectedIds);
    $("doc-name").value = doc.name;
    renderAll(); autosave(); syncHistoryButtons();
    setStatus(message);
  }
  function undo() {
    if (!undoStack.length) return;
    redoStack.push(JSON.stringify(doc));
    restoreFrom(undoStack.pop(), "Undone.");
  }
  function redo() {
    if (!redoStack.length) return;
    undoStack.push(JSON.stringify(doc));
    restoreFrom(redoStack.pop(), "Redone.");
  }
  function syncHistoryButtons() {
    $("btn-undo").disabled = !undoStack.length;
    $("btn-redo").disabled = !redoStack.length;
  }

  /* ---------- rendering ---------- */
  function applyView() {
    world.style.transform = "translate(" + view.x + "px," + view.y + "px) scale(" + view.scale + ")";
    $("zoom-label").textContent = Math.round(view.scale * 100) + "%";
    renderSelection();
    renderFrameLabels();
    if (doc) renderComments();
  }

  function elementNode(e) {
    var node = document.createElement("div");
    node.className = "el " + e.type + (e.locked ? " locked" : "");
    node.dataset.id = e.id;
    node.style.left = e.x + "px"; node.style.top = e.y + "px";
    node.style.width = e.width + "px"; node.style.height = e.height + "px";
    node.style.opacity = e.opacity;
    if (e.type === "image") {
      node.style.borderRadius = e.radius + "px";
      node.style.overflow = "hidden";
      node.style.background = "#e2e8f0";
      if (e.strokeWidth > 0) node.style.border = e.strokeWidth + "px solid " + e.stroke;
      if (e.src) {
        var img = document.createElement("img");
        img.src = e.src; img.alt = e.name; img.draggable = false;
        img.style.width = "100%"; img.style.height = "100%";
        img.style.objectFit = "cover"; img.style.display = "block"; img.style.pointerEvents = "none";
        node.appendChild(img);
      } else {
        node.textContent = "Image";
        node.style.display = "flex"; node.style.alignItems = "center"; node.style.justifyContent = "center";
        node.style.color = "#64748b"; node.style.fontSize = "15px"; node.style.fontWeight = "600";
      }
    } else if (e.type === "text") {
      node.textContent = e.text;
      node.style.color = e.fill;
      node.style.fontSize = e.fontSize + "px";
      node.style.fontWeight = e.fontWeight;
      node.style.textAlign = e.textAlign;
    } else if (e.type === "line") {
      node.style.background = e.strokeWidth ? e.stroke : e.fill;
      node.style.borderRadius = "999px";
    } else {
      node.style.background = e.fill;
      node.style.borderRadius = e.type === "circle" ? "50%" : e.radius + "px";
      if (e.strokeWidth > 0) node.style.border = e.strokeWidth + "px solid " + e.stroke;
    }
    return node;
  }

  function renderCanvas() {
    viewport.style.backgroundColor = doc.canvas.background;
    world.innerHTML = "";
    doc.elements.forEach(function (e) { if (e.visible) world.appendChild(elementNode(e)); });
    renderComments();
    $("empty-state").hidden = doc.elements.length > 0;
    renderFrameLabels();
    renderSelection();
  }

  function renderFrameLabels() {
    world.querySelectorAll(".frame-label").forEach(function (n) { n.remove(); });
    if (!doc) return;
    doc.elements.forEach(function (e) {
      if (e.type !== "frame" || !e.visible) return;
      var label = document.createElement("div");
      label.className = "frame-label";
      label.textContent = e.name + "  ·  " + Math.round(e.width) + "×" + Math.round(e.height);
      label.style.left = e.x + "px";
      label.style.top = e.y + "px";
      label.style.fontSize = (12 / view.scale) + "px";
      label.style.transform = "translateY(-160%)";
      world.appendChild(label);
    });
  }

  var HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
  function selectionBounds(els) {
    var x1 = Math.min.apply(null, els.map(function (e) { return e.x; }));
    var y1 = Math.min.apply(null, els.map(function (e) { return e.y; }));
    var x2 = Math.max.apply(null, els.map(function (e) { return e.x + e.width; }));
    var y2 = Math.max.apply(null, els.map(function (e) { return e.y + e.height; }));
    return { x: x1, y: y1, width: x2 - x1, height: y2 - y1 };
  }
  function renderSelection() {
    world.querySelectorAll(".selection-box").forEach(function (n) { n.remove(); });
    var els = selEls().filter(function (e) { return e.visible; });
    if (!els.length) return;
    els.forEach(function (e) {
      var box = document.createElement("div");
      box.className = "selection-box";
      box.style.left = e.x + "px"; box.style.top = e.y + "px";
      box.style.width = e.width + "px"; box.style.height = e.height + "px";
      box.style.borderWidth = (1.5 / view.scale) + "px";
      if (els.length === 1) {
        var size = 9 / view.scale;
        HANDLES.forEach(function (h) {
          var handle = document.createElement("div");
          handle.className = "handle"; handle.dataset.handle = h;
          handle.style.width = size + "px"; handle.style.height = size + "px";
          handle.style.borderWidth = (1.5 / view.scale) + "px";
          var hx = h.indexOf("w") >= 0 ? -size / 2 : h.indexOf("e") >= 0 ? e.width - size / 2 : e.width / 2 - size / 2;
          var hy = h.indexOf("n") >= 0 ? -size / 2 : h.indexOf("s") >= 0 ? e.height - size / 2 : e.height / 2 - size / 2;
          handle.style.left = hx + "px"; handle.style.top = hy + "px";
          handle.style.cursor = h + "-resize";
          box.appendChild(handle);
        });
      }
      world.appendChild(box);
    });
    if (els.length > 1) {
      var b = selectionBounds(els);
      var group = document.createElement("div");
      group.className = "selection-box group-box";
      group.style.left = b.x + "px"; group.style.top = b.y + "px";
      group.style.width = b.width + "px"; group.style.height = b.height + "px";
      group.style.borderWidth = (1.5 / view.scale) + "px";
      world.appendChild(group);
    }
  }

  function renderGuides(guides) {
    world.querySelectorAll(".snap-guide").forEach(function (n) { n.remove(); });
    if (!guides || !guides.length) return;
    var b = bounds(), pad = 400, thick = 1.2 / view.scale;
    guides.forEach(function (g) {
      var line = document.createElement("div");
      line.className = "snap-guide";
      if (g.axis === "v") {
        line.style.left = g.at + "px"; line.style.top = (b.y - pad) + "px";
        line.style.width = thick + "px"; line.style.height = (b.height + pad * 2) + "px";
      } else {
        line.style.top = g.at + "px"; line.style.left = (b.x - pad) + "px";
        line.style.height = thick + "px"; line.style.width = (b.width + pad * 2) + "px";
      }
      world.appendChild(line);
    });
  }

  var LAYER_ICONS = { frame: "frame", rect: "rect", circle: "circle", line: "line", text: "text", image: "image" };
  function renderLayers() {
    var filter = ($("layer-filter").value || "").trim().toLowerCase();
    layersEl.innerHTML = "";
    var shown = 0;
    doc.elements.slice().reverse().forEach(function (e) {
      if (filter && e.name.toLowerCase().indexOf(filter) < 0) return;
      shown++;
      var li = document.createElement("li");
      li.className = "layer" + (isSelected(e.id) ? " selected" : "") +
        (e.visible ? "" : " hidden-layer is-hidden") + (e.locked ? " is-locked" : "");
      li.dataset.id = e.id;
      li.innerHTML =
        '<span class="layer-icon">' + icon(LAYER_ICONS[e.type] || "rect") + "</span>" +
        '<span class="layer-name" title="Double-click to rename"></span>' +
        (e.groupId ? '<span class="group-chip" title="Grouped — Alt-click selects one member"></span>' : "") +
        '<span class="layer-actions">' +
          '<button data-act="up" title="Bring forward" aria-label="Bring forward">' + icon("up") + "</button>" +
          '<button data-act="down" title="Send backward" aria-label="Send backward">' + icon("down") + "</button>" +
          '<button data-act="vis" class="act-vis" title="' + (e.visible ? "Hide layer" : "Show layer") + '" aria-label="Toggle visibility">' + icon(e.visible ? "eye" : "eye-off") + "</button>" +
          '<button data-act="lock" class="act-lock" title="' + (e.locked ? "Unlock layer" : "Lock layer") + '" aria-label="Toggle lock">' + icon(e.locked ? "lock" : "unlock") + "</button>" +
        "</span>";
      li.querySelector(".layer-name").textContent = e.name;
      if (e.groupId) li.querySelector(".group-chip").textContent = groupName(e.groupId);
      layersEl.appendChild(li);
    });
    if (!shown) {
      layersEl.innerHTML = '<li class="layer-empty">' +
        (filter ? "No layers match “" + filter + "”." : "No elements yet.<br>Draw something, or load a template.") + "</li>";
    }
    $("layer-count").textContent = doc.elements.length || "";
  }

  function renderProps() {
    var els = selEls(), e = selected();
    $("no-selection").hidden = els.length > 0;
    $("multi-props").hidden = els.length < 2;
    $("props").hidden = els.length !== 1;
    $("selection-info").textContent =
      els.length > 1 ? els.length + " selected" :
      e ? e.type.charAt(0).toUpperCase() + e.type.slice(1) : "";
    if (els.length > 1) {
      $("multi-count").textContent = els.length;
      var sameGroup = els[0].groupId && els.every(function (x) { return x.groupId === els[0].groupId; });
      $("btn-group-label").textContent = sameGroup ? "Ungroup" : "Group";
    }
    $("p-canvas-bg").value = toHex(doc.canvas.background);
    $("p-canvas-bg-text").value = doc.canvas.background;
    renderPalette();
    if (els.length !== 1 || !e) return;
    $("p-name").value = e.name;
    $("p-x").value = Math.round(e.x); $("p-y").value = Math.round(e.y);
    $("p-w").value = Math.round(e.width); $("p-h").value = Math.round(e.height);
    $("p-fill").value = toHex(e.fill); $("p-fill-text").value = e.fill;
    $("p-stroke").value = toHex(e.stroke); $("p-stroke-text").value = e.stroke;
    $("p-stroke-width").value = e.strokeWidth;
    $("p-radius").value = e.radius;
    $("p-opacity").value = Math.round(e.opacity * 100);
    $("p-opacity-out").textContent = Math.round(e.opacity * 100) + "%";
    $("group-props").hidden = !e.groupId;
    if (e.groupId) $("group-name").textContent = "“" + groupName(e.groupId) + "” (" + groupMembers(e.groupId).length + " layers)";
    $("text-props").style.display = e.type === "text" ? "" : "none";
    $("image-props").hidden = e.type !== "image";
    if (e.type === "text") {
      $("p-text").value = e.text;
      $("p-font-size").value = e.fontSize;
      $("p-font-weight").value = String(e.fontWeight);
      document.querySelectorAll("[data-text-align]").forEach(function (b) {
        b.classList.toggle("active", b.dataset.textAlign === e.textAlign);
      });
    }
  }

  function toHex(color) {
    if (/^#[0-9a-f]{6}$/i.test(color || "")) return color;
    if (/^#[0-9a-f]{3}$/i.test(color || "")) return "#" + color.slice(1).split("").map(function (c) { return c + c; }).join("");
    return "#ffffff";
  }
  function renderAll() { renderCanvas(); renderLayers(); renderProps(); applyView(); }
  function commit(message) { renderAll(); autosave(); if (message) setStatus(message); }

  /* ---------- colour palette + recents ---------- */
  function recentColors() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); } catch (err) { return []; }
  }
  function addRecent(color) {
    if (!/^#[0-9a-f]{6}$/i.test(color || "")) return;
    var list = [color.toLowerCase()].concat(recentColors().filter(function (c) { return c !== color.toLowerCase(); })).slice(0, 10);
    try { localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch (err) { /* private mode */ }
    renderPalette();
  }
  function swatch(color, current) {
    var b = document.createElement("button");
    b.className = "swatch" + (current && color.toLowerCase() === current.toLowerCase() ? " current" : "");
    b.style.background = color;
    b.title = color.toUpperCase() + " — apply as fill";
    b.setAttribute("aria-label", "Apply fill " + color);
    b.addEventListener("click", function () {
      var e = selected(); if (!e) return;
      pushHistory();
      e.fill = color;
      addRecent(color);
      commit("Fill set to " + color.toUpperCase() + ".");
    });
    return b;
  }
  function renderPalette() {
    var e = selected(), current = e ? e.fill : null;
    var pal = $("palette"); pal.innerHTML = "";
    PALETTE.forEach(function (c) { pal.appendChild(swatch(c, current)); });
    var rec = $("recent-colors"); rec.innerHTML = "";
    recentColors().forEach(function (c) { rec.appendChild(swatch(c, current)); });
  }

  /* ---------- view helpers ---------- */
  function toWorld(clientX, clientY) {
    var r = viewport.getBoundingClientRect();
    return { x: (clientX - r.left - view.x) / view.scale, y: (clientY - r.top - view.y) / view.scale };
  }
  function bounds() {
    var vis = doc.elements.filter(function (e) { return e.visible; });
    if (!vis.length) return { x: 0, y: 0, width: 800, height: 600 };
    return selectionBounds(vis);
  }
  function fitToScreen() {
    var b = bounds(), r = viewport.getBoundingClientRect();
    if (r.width < 50 || r.height < 50) return;
    var pad = document.body.classList.contains("presenting") ? 32 : (r.width < 600 ? 28 : 76);
    view.scale = Math.min(1.6, Math.max(0.08, Math.min((r.width - pad) / b.width, (r.height - pad) / b.height)));
    view.x = (r.width - b.width * view.scale) / 2 - b.x * view.scale;
    view.y = (r.height - b.height * view.scale) / 2 - b.y * view.scale;
    applyView();
  }
  function zoomBy(factor, cx, cy) {
    var r = viewport.getBoundingClientRect();
    var px = cx == null ? r.width / 2 : cx - r.left;
    var py = cy == null ? r.height / 2 : cy - r.top;
    var next = Math.min(4, Math.max(0.08, view.scale * factor));
    view.x = px - (px - view.x) * (next / view.scale);
    view.y = py - (py - view.y) * (next / view.scale);
    view.scale = next;
    applyView();
  }

  /* ---------- element operations ---------- */
  var DEFAULTS = {
    frame: { name: "Frame", fill: "#ffffff", radius: 8 },
    rect: { name: "Rectangle", fill: "#38bdf8", radius: 8 },
    circle: { name: "Ellipse", fill: "#f59e0b", radius: 0 },
    line: { name: "Line", fill: "#111827", stroke: "#111827", strokeWidth: 4, radius: 0 },
    text: { name: "Text", fill: "#111827", radius: 0, text: "Type something", fontSize: 28, fontWeight: 600 },
    image: { name: "Image", fill: "#e2e8f0", radius: 12 }
  };
  function createElement(type, x, y, width, height) {
    var d = DEFAULTS[type];
    var e = {
      id: uid(), type: type, name: d.name, x: x, y: y,
      width: Math.max(2, width), height: Math.max(2, height),
      fill: d.fill, stroke: d.stroke || "#111827", strokeWidth: d.strokeWidth || 0,
      opacity: 1, radius: d.radius || 0, text: d.text || "",
      fontSize: d.fontSize || 16, fontWeight: d.fontWeight || 400, textAlign: "left",
      visible: true, locked: false, groupId: "", src: ""
    };
    doc.elements.push(e);
    setSelection([e.id]);
    return e;
  }
  function deleteSelected() {
    var els = selEls(); if (!els.length) return;
    pushHistory();
    var ids = {};
    els.forEach(function (e) { ids[e.id] = true; });
    doc.elements = doc.elements.filter(function (x) { return !ids[x.id]; });
    pruneGroups();
    selectedIds = [];
    commit(els.length === 1 ? "Deleted “" + els[0].name + "”." : "Deleted " + els.length + " layers.");
  }
  function duplicateSelected() {
    var els = selEls(); if (!els.length) return;
    pushHistory();
    var groupMap = {};
    var copies = els.map(function (e) {
      var copy = clone(e);
      copy.id = uid(); copy.name = e.name + " copy"; copy.x += 24; copy.y += 24; copy.locked = false;
      if (copy.groupId) {
        if (!groupMap[copy.groupId]) {
          groupMap[copy.groupId] = "group-" + uid();
          doc.groups[groupMap[copy.groupId]] = groupName(copy.groupId) + " copy";
        }
        copy.groupId = groupMap[copy.groupId];
      }
      doc.elements.push(copy);
      return copy.id;
    });
    setSelection(copies);
    commit(els.length === 1 ? "Duplicated “" + els[0].name + "”." : "Duplicated " + els.length + " layers.");
  }
  function moveLayer(id, dir) {
    var i = doc.elements.findIndex(function (e) { return e.id === id; });
    var j = i + dir;
    if (i < 0 || j < 0 || j >= doc.elements.length) return;
    pushHistory();
    var tmp = doc.elements[i]; doc.elements[i] = doc.elements[j]; doc.elements[j] = tmp;
    commit();
  }

  /* ---------- groups ---------- */
  function groupSelected() {
    var els = selEls();
    if (els.length < 2) { setStatus("Select at least 2 layers (Shift-click), then Ctrl+G to group them."); return; }
    if (els[0].groupId && els.every(function (e) { return e.groupId === els[0].groupId; })) { ungroupSelected(); return; }
    pushHistory();
    var gid = "group-" + uid();
    doc.groups[gid] = "Group " + (Object.keys(doc.groups).length + 1);
    els.forEach(function (e) { e.groupId = gid; });
    pruneGroups();
    setSelection(els.map(function (e) { return e.id; }));
    commit("Grouped " + els.length + " layers as “" + doc.groups[gid] + "” — they now move together. Alt-click picks one member.");
    toast("Grouped " + els.length + " layers.");
  }
  function ungroupSelected() {
    var els = selEls().filter(function (e) { return e.groupId; });
    if (!els.length) { setStatus("The selection is not grouped."); return; }
    pushHistory();
    var names = [];
    els.forEach(function (e) { if (names.indexOf(groupName(e.groupId)) < 0) names.push(groupName(e.groupId)); e.groupId = ""; });
    pruneGroups();
    commit("Ungrouped “" + names.join("”, “") + "”.");
    toast("Ungrouped.");
  }

  /* ---------- comment pins ---------- */
  function renderComments() {
    world.querySelectorAll(".comment-pin").forEach(function (n) { n.remove(); });
    if (!showComments || !doc.comments) return;
    var size = 26 / view.scale;
    doc.comments.forEach(function (c, i) {
      var pin = document.createElement("button");
      pin.className = "comment-pin" + (c.resolved ? " resolved" : "") + (c.id === activeCommentId ? " active" : "");
      pin.dataset.commentId = c.id;
      pin.textContent = c.resolved ? "✓" : String(i + 1);
      pin.title = c.text || "Comment pin";
      pin.setAttribute("aria-label", "Comment " + (i + 1) + (c.resolved ? " (resolved)" : "") + ": " + (c.text || "empty"));
      pin.style.left = c.x + "px"; pin.style.top = c.y + "px";
      pin.style.width = size + "px"; pin.style.height = size + "px";
      pin.style.fontSize = (12 / view.scale) + "px";
      pin.style.borderWidth = (2 / view.scale) + "px";
      world.appendChild(pin);
    });
  }
  function commentById(id) { return (doc.comments || []).find(function (c) { return c.id === id; }) || null; }
  function openCommentEditor(c) {
    activeCommentId = c.id;
    var idx = doc.comments.indexOf(c);
    $("comment-editor-title").textContent = "Comment " + (idx + 1) + (c.resolved ? " · resolved" : "");
    $("comment-text").value = c.text;
    $("btn-comment-resolve").textContent = c.resolved ? "Reopen" : "Resolve";
    var ed = $("comment-editor"), r = viewport.getBoundingClientRect();
    ed.hidden = false;
    var sx = view.x + c.x * view.scale, sy = view.y + c.y * view.scale;
    ed.style.left = Math.max(12, Math.min(sx + 16, r.width - 312)) + "px";
    ed.style.top = Math.max(12, Math.min(sy - 10, r.height - 230)) + "px";
    renderComments();
    $("comment-text").focus();
  }
  function closeCommentEditor() {
    /* an untouched empty pin is clutter — drop it */
    var c = commentById(activeCommentId);
    if (c && !c.text && !$("comment-text").value.trim()) {
      doc.comments = doc.comments.filter(function (x) { return x.id !== c.id; });
      autosave();
    }
    activeCommentId = null;
    $("comment-editor").hidden = true;
    renderComments();
  }
  function addCommentAt(p) {
    pushHistory();
    var c = { id: "comment-" + uid(), x: Math.round(p.x), y: Math.round(p.y), text: "", resolved: false, createdAt: new Date().toISOString() };
    doc.comments.push(c);
    commit();
    openCommentEditor(c);
    setStatus("Comment pin placed — type the note and Save. Pins are saved in the design JSON, not in image exports.");
  }

  /* ---------- components (reusable selections, stored locally) ---------- */
  function loadComponents() {
    try {
      var list = JSON.parse(localStorage.getItem(COMPONENTS_KEY) || "[]");
      return Array.isArray(list) ? list.filter(function (c) { return c && Array.isArray(c.elements) && c.elements.length; }) : [];
    } catch (err) { return []; }
  }
  function storeComponents(list) {
    try { localStorage.setItem(COMPONENTS_KEY, JSON.stringify(list)); return true; }
    catch (err) { setStatus("Browser storage is full — the component could not be saved (large images?)."); return false; }
  }
  function saveComponent(name) {
    var els = selEls();
    if (!els.length) { setStatus("Select one or more layers first, then save them as a component."); return false; }
    var b = selectionBounds(els);
    var elements = els.map(function (e) {
      var copy = clone(e);
      copy.x -= b.x; copy.y -= b.y; copy.locked = false;
      return copy;
    });
    var comp = {
      id: "comp-" + uid(),
      name: (name || "").trim() || (els.length === 1 ? els[0].name : "Component"),
      width: Math.round(b.width), height: Math.round(b.height),
      elements: elements, createdAt: new Date().toISOString()
    };
    var list = loadComponents();
    list.unshift(comp);
    if (!storeComponents(list)) return false;
    setStatus("Saved component “" + comp.name + "” (" + els.length + " layer" + (els.length === 1 ? "" : "s") + ") to this browser's library.");
    toast("Component saved — insert it from Components.");
    return true;
  }
  function insertComponent(comp) {
    pushHistory();
    var c = viewportCentre();
    var gid = comp.elements.length > 1 ? "group-" + uid() : "";
    if (gid) doc.groups[gid] = comp.name;
    var ids = normalize({ elements: clone(comp.elements) }).elements.map(function (copy) {
      copy.id = uid(); copy.locked = false; copy.visible = true;
      copy.x += Math.round(c.x - comp.width / 2);
      copy.y += Math.round(c.y - comp.height / 2);
      copy.groupId = gid;
      doc.elements.push(copy);
      return copy.id;
    });
    setSelection(ids);
    commit("Inserted component “" + comp.name + "” — ordinary editable layers" + (gid ? ", grouped so they move together (Ctrl+Shift+G ungroups)." : "."));
    toast("Component inserted.");
  }
  function buildComponentLibrary() {
    var grid = $("component-grid"), list = loadComponents();
    grid.innerHTML = "";
    var els = selEls();
    $("btn-component-save").disabled = !els.length;
    $("component-save-hint").textContent = els.length
      ? els.length + " layer" + (els.length === 1 ? "" : "s") + " selected — saving stores a copy in this browser, reusable in every design."
      : "Nothing selected. Select layers on the canvas (Shift-click for several), then save them here as a reusable component.";
    if (!list.length) {
      grid.innerHTML = '<div class="component-empty">No components yet.<br>Select a button, card or row you reuse, name it above, and save it — it will be here in every design.</div>';
      return;
    }
    list.forEach(function (comp) {
      var card = document.createElement("div");
      card.className = "component-card";
      var preview = document.createElement("div");
      preview.className = "component-preview";
      var mini = document.createElement("div");
      mini.className = "mini";
      mini.style.width = comp.width + "px"; mini.style.height = comp.height + "px";
      var s = Math.min(226 / Math.max(1, comp.width), 106 / Math.max(1, comp.height), 1.6);
      mini.style.left = "50%"; mini.style.top = "50%";
      mini.style.transform = "translate(-50%,-50%) scale(" + s + ")";
      normalize({ elements: clone(comp.elements) }).elements.forEach(function (e) {
        if (!e.visible) return;
        var node = elementNode(e);
        node.style.boxShadow = "none"; node.style.pointerEvents = "none";
        mini.appendChild(node);
      });
      preview.appendChild(mini);
      var meta = document.createElement("div");
      meta.className = "component-meta";
      meta.innerHTML = "<strong></strong><span></span>" +
        '<div class="component-actions"><button class="btn btn-primary" data-comp-insert>Insert</button>' +
        '<button class="btn btn-danger-quiet" data-comp-delete>Delete</button></div>';
      meta.querySelector("strong").textContent = comp.name;
      meta.querySelector("span").textContent = comp.elements.length + " layer" + (comp.elements.length === 1 ? "" : "s") +
        " · " + comp.width + "×" + comp.height;
      meta.querySelector("[data-comp-insert]").addEventListener("click", function () {
        insertComponent(comp); closeModals();
      });
      meta.querySelector("[data-comp-delete]").addEventListener("click", function () {
        storeComponents(loadComponents().filter(function (x) { return x.id !== comp.id; }));
        buildComponentLibrary();
        setStatus("Deleted component “" + comp.name + "” from this browser's library.");
      });
      card.appendChild(preview); card.appendChild(meta);
      grid.appendChild(card);
    });
  }
  function openComponents(suggestName) {
    if (suggestName) $("component-name").value = suggestName;
    buildComponentLibrary();
    openModal("components-modal");
    if (selEls().length) $("component-name").focus();
  }

  /* ---------- images ---------- */
  function viewportCentre() {
    var r = viewport.getBoundingClientRect();
    return toWorld(r.left + r.width / 2, r.top + r.height / 2);
  }
  function addImageElement(src, naturalW, naturalH, at, name) {
    var maxW = 520, scale = Math.min(1, maxW / Math.max(1, naturalW));
    var w = Math.max(40, Math.round(naturalW * scale)), h = Math.max(40, Math.round(naturalH * scale));
    var c = at || viewportCentre();
    pushHistory();
    if (replaceImageId && byId(replaceImageId)) {
      var target = byId(replaceImageId);
      target.src = src; target.width = w; target.height = h;
      if (name) target.name = name;
      setSelection([target.id]); replaceImageId = null;
      commit("Image replaced.");
      return target;
    }
    var e = createElement("image", Math.round(c.x - w / 2), Math.round(c.y - h / 2), w, h);
    e.src = src; if (name) e.name = name;
    commit("Image added — drag to move, handles to resize, align it from Properties.");
    return e;
  }
  function importImageFile(file, at) {
    if (!file || !/^image\//.test(file.type || "")) { setStatus("That file is not an image."); return; }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var nw = img.naturalWidth || img.width, nh = img.naturalHeight || img.height;
        var name = (file.name || "Image").replace(/\.[a-z0-9]+$/i, "") || "Image";
        if (Math.max(nw, nh) > MAX_IMAGE_PX) {
          var k = MAX_IMAGE_PX / Math.max(nw, nh);
          var canvas = document.createElement("canvas");
          canvas.width = Math.round(nw * k); canvas.height = Math.round(nh * k);
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          var type = /jpeg|webp/.test(file.type) ? file.type : "image/png";
          addImageElement(canvas.toDataURL(type, 0.92), canvas.width, canvas.height, at, name);
          setStatus("Large image downscaled to " + canvas.width + "×" + canvas.height + "px (max " + MAX_IMAGE_PX + "px) so the design file stays light.");
        } else {
          addImageElement(reader.result, nw, nh, at, name);
        }
      };
      img.onerror = function () { setStatus("Could not read that image."); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  /* ---------- copy / paste layers (single or group) ---------- */
  function copySelected() {
    var els = selEls();
    if (!els.length) { setStatus("Select a layer first, then Ctrl+C."); return false; }
    var groups = {};
    els.forEach(function (e) { if (e.groupId) groups[e.groupId] = groupName(e.groupId); });
    layerClipboard = { elements: clone(els), groups: groups }; pasteCount = 0;
    var payload = JSON.stringify({ format: "sketchlane-element", version: 1, elements: els, groups: groups });
    try { localStorage.setItem(CLIPBOARD_KEY, payload); } catch (err) { /* image layers may exceed quota */ }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(payload).catch(function () { /* internal clipboard still works */ });
    }
    setStatus(els.length === 1
      ? "Copied “" + els[0].name + "” — Ctrl+V pastes it here or in another design."
      : "Copied " + els.length + " layers — Ctrl+V pastes them here or in another design.");
    return true;
  }
  function readLayerClipboard() {
    if (layerClipboard && layerClipboard.elements && layerClipboard.elements.length) return layerClipboard;
    try {
      var raw = JSON.parse(localStorage.getItem(CLIPBOARD_KEY) || "null");
      if (raw && raw.format === "sketchlane-element") {
        if (Array.isArray(raw.elements) && raw.elements.length)
          return { elements: raw.elements, groups: raw.groups || {} };
        if (raw.element) return { elements: [raw.element], groups: {} }; // v0.3 clipboard
      }
    } catch (err) { /* ignore */ }
    return null;
  }
  function pasteLayer() {
    var clip = readLayerClipboard(); if (!clip) return false;
    pushHistory();
    pasteCount += 1;
    var groupMap = {};
    var pasted = normalize({ elements: clone(clip.elements) }).elements.map(function (copy) {
      copy.id = uid(); copy.locked = false; copy.visible = true;
      if (copy.groupId) {
        if (!groupMap[copy.groupId]) {
          groupMap[copy.groupId] = "group-" + uid();
          doc.groups[groupMap[copy.groupId]] = clip.groups[copy.groupId] || "Group";
        }
        copy.groupId = groupMap[copy.groupId];
      }
      copy.x += 24 * pasteCount; copy.y += 24 * pasteCount;
      doc.elements.push(copy);
      return copy.id;
    });
    setSelection(pasted);
    commit(pasted.length === 1 ? "Pasted layer." : "Pasted " + pasted.length + " layers.");
    return true;
  }

  /* ---------- align & distribute ---------- */
  function alignReference(e) {
    var cx = e.x + e.width / 2, cy = e.y + e.height / 2;
    var frames = doc.elements.filter(function (f) {
      return f.type === "frame" && f.id !== e.id && f.visible &&
        cx >= f.x && cx <= f.x + f.width && cy >= f.y && cy <= f.y + f.height;
    });
    if (frames.length) {
      frames.sort(function (a, b) { return a.width * a.height - b.width * b.height; });
      return { box: frames[0], label: "“" + frames[0].name + "”" };
    }
    var others = doc.elements.filter(function (x) { return x.visible && x.id !== e.id; });
    if (!others.length) return null;
    return { box: selectionBounds(others), label: "the canvas" };
  }
  function alignSelected(mode) {
    var els = selEls(); if (!els.length) return;
    var box, label;
    if (els.length > 1) { box = selectionBounds(els); label = "each other"; }
    else {
      var ref = alignReference(els[0]);
      if (!ref) { setStatus("Nothing to align to yet — add a frame first."); return; }
      box = ref.box; label = ref.label;
    }
    pushHistory();
    els.forEach(function (e) {
      if (mode === "left") e.x = box.x;
      else if (mode === "center") e.x = box.x + (box.width - e.width) / 2;
      else if (mode === "right") e.x = box.x + box.width - e.width;
      else if (mode === "top") e.y = box.y;
      else if (mode === "middle") e.y = box.y + (box.height - e.height) / 2;
      else if (mode === "bottom") e.y = box.y + box.height - e.height;
      e.x = Math.round(e.x); e.y = Math.round(e.y);
    });
    commit("Aligned " + (els.length > 1 ? els.length + " layers to " : "“" + els[0].name + "” to ") + label + ".");
  }
  function distribute(axis) {
    var els = selEls().slice();
    if (els.length < 3) { setStatus("Select at least 3 layers to distribute."); return; }
    var pos = axis === "h" ? "x" : "y", size = axis === "h" ? "width" : "height";
    els.sort(function (a, b) { return a[pos] - b[pos]; });
    var first = els[0], last = els[els.length - 1];
    var span = (last[pos] + last[size]) - first[pos];
    var totalSize = els.reduce(function (sum, e) { return sum + e[size]; }, 0);
    var gap = (span - totalSize) / (els.length - 1);
    pushHistory();
    var cursor = first[pos];
    els.forEach(function (e) { e[pos] = Math.round(cursor); cursor += e[size] + gap; });
    commit("Distributed " + els.length + " layers " + (axis === "h" ? "horizontally" : "vertically") + ".");
  }

  /* ---------- snap guides ---------- */
  function snapMove(origBounds, dx, dy) {
    var threshold = 7 / view.scale;
    var movingX = [origBounds.x + dx, origBounds.x + origBounds.width / 2 + dx, origBounds.x + origBounds.width + dx];
    var movingY = [origBounds.y + dy, origBounds.y + origBounds.height / 2 + dy, origBounds.y + origBounds.height + dy];
    var bestX = null, bestY = null;
    doc.elements.forEach(function (e) {
      if (!e.visible || isSelected(e.id)) return;
      [e.x, e.x + e.width / 2, e.x + e.width].forEach(function (target) {
        movingX.forEach(function (m) {
          var adj = target - m;
          if (Math.abs(adj) <= threshold && (!bestX || Math.abs(adj) < Math.abs(bestX.adj))) bestX = { adj: adj, at: target };
        });
      });
      [e.y, e.y + e.height / 2, e.y + e.height].forEach(function (target) {
        movingY.forEach(function (m) {
          var adj = target - m;
          if (Math.abs(adj) <= threshold && (!bestY || Math.abs(adj) < Math.abs(bestY.adj))) bestY = { adj: adj, at: target };
        });
      });
    });
    var guides = [];
    if (bestX) { dx += bestX.adj; guides.push({ axis: "v", at: bestX.at }); }
    if (bestY) { dy += bestY.adj; guides.push({ axis: "h", at: bestY.at }); }
    return { dx: dx, dy: dy, guides: guides };
  }

  /* ---------- pointer interaction ---------- */
  viewport.addEventListener("pointerdown", function (ev) {
    if (document.body.classList.contains("presenting")) return;
    if (ev.target.closest && ev.target.closest("#comment-editor")) return;
    viewport.setPointerCapture(ev.pointerId);
    var start = toWorld(ev.clientX, ev.clientY);
    var handle = ev.target.closest ? ev.target.closest(".handle") : null;
    var elNode = ev.target.closest ? ev.target.closest(".el") : null;
    var pin = ev.target.closest ? ev.target.closest(".comment-pin") : null;
    if (pin) {
      var pc = commentById(pin.dataset.commentId);
      if (pc) openCommentEditor(pc);
      return;
    }
    if (tool === "comment" && ev.button === 0) { addCommentAt(start); return; }

    if (spaceDown || tool === "hand" || ev.button === 1) {
      drag = { kind: "pan", startX: ev.clientX, startY: ev.clientY, viewX: view.x, viewY: view.y };
      viewport.classList.add("panning");
      return;
    }
    if (handle && selected()) {
      pushHistory();
      drag = { kind: "resize", handle: handle.dataset.handle, start: start, orig: clone(selected()) };
      return;
    }
    if (tool !== "select") {
      pushHistory();
      var created = createElement(tool, start.x, start.y, 2, 2);
      drag = { kind: "draw", start: start, id: created.id, moved: false };
      renderAll();
      return;
    }
    if (elNode) {
      var e = byId(elNode.dataset.id);
      if (e && !e.locked) {
        if (ev.shiftKey) {
          toggleSelection(e.id, ev.altKey);
          renderAll();
          setStatus(selEls().length + " layers selected.");
          return;
        }
        if (ev.altKey) setSelection([e.id], true);
        else if (!isSelected(e.id)) setSelection([e.id]);
        var orig = {};
        selEls().forEach(function (s) { orig[s.id] = { x: s.x, y: s.y }; });
        drag = { kind: "move", start: start, orig: orig, origBounds: selectionBounds(selEls()), pushed: false };
        renderAll();
        return;
      }
    }
    if (!ev.shiftKey) selectedIds = [];
    drag = { kind: "pan", startX: ev.clientX, startY: ev.clientY, viewX: view.x, viewY: view.y };
    viewport.classList.add("panning");
    renderAll();
  });

  viewport.addEventListener("pointermove", function (ev) {
    if (!drag) return;
    var p = toWorld(ev.clientX, ev.clientY);
    if (drag.kind === "pan") {
      view.x = drag.viewX + (ev.clientX - drag.startX);
      view.y = drag.viewY + (ev.clientY - drag.startY);
      applyView();
    } else if (drag.kind === "move") {
      var els = selEls(); if (!els.length) return;
      if (!drag.pushed) { pushHistory(); drag.pushed = true; }
      var snapped = snapMove(drag.origBounds, p.x - drag.start.x, p.y - drag.start.y);
      els.forEach(function (e) {
        e.x = Math.round(drag.orig[e.id].x + snapped.dx);
        e.y = Math.round(drag.orig[e.id].y + snapped.dy);
      });
      renderCanvas(); renderProps(); renderGuides(snapped.guides);
    } else if (drag.kind === "draw") {
      var d = byId(drag.id); if (!d) return;
      drag.moved = true;
      d.x = Math.min(drag.start.x, p.x); d.y = Math.min(drag.start.y, p.y);
      d.width = Math.max(2, Math.abs(p.x - drag.start.x));
      d.height = d.type === "line" ? Math.max(2, Math.abs(p.y - drag.start.y) || 4) : Math.max(2, Math.abs(p.y - drag.start.y));
      renderCanvas(); renderProps();
    } else if (drag.kind === "resize") {
      var s = selected(); if (!s) return;
      var o = drag.orig, dx = p.x - drag.start.x, dy = p.y - drag.start.y, h = drag.handle;
      if (h.indexOf("e") >= 0) s.width = Math.max(2, o.width + dx);
      if (h.indexOf("s") >= 0) s.height = Math.max(2, o.height + dy);
      if (h.indexOf("w") >= 0) { s.width = Math.max(2, o.width - dx); s.x = o.x + (o.width - s.width); }
      if (h.indexOf("n") >= 0) { s.height = Math.max(2, o.height - dy); s.y = o.y + (o.height - s.height); }
      renderCanvas(); renderProps();
    }
  });

  function endDrag() {
    if (!drag) return;
    if (drag.kind === "draw") {
      var d = byId(drag.id);
      if (d && !drag.moved) {
        if (d.type === "text") { d.width = 320; d.height = 44; }
        else if (d.type === "frame") { d.width = 390; d.height = 844; }
        else if (d.type === "line") { d.width = 240; d.height = 4; }
        else { d.width = 180; d.height = 140; }
      }
      setTool("select");
      commit(d ? "Added " + d.name.toLowerCase() + ". Drag to move, use handles to resize." : "");
    } else if (drag.kind === "move" || drag.kind === "resize") {
      renderGuides([]);
      commit();
    }
    drag = null;
    viewport.classList.remove("panning");
  }
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);

  viewport.addEventListener("dblclick", function (ev) {
    var node = ev.target.closest ? ev.target.closest(".el.text") : null;
    if (!node) return;
    setSelection([node.dataset.id]);
    renderAll();
    document.body.classList.add("show-props");
    var ta = $("p-text"); ta.focus(); ta.select();
    setStatus("Editing text in the Properties panel.");
  });

  viewport.addEventListener("wheel", function (ev) {
    ev.preventDefault();
    zoomBy(ev.deltaY < 0 ? 1.1 : 1 / 1.1, ev.clientX, ev.clientY);
  }, { passive: false });

  /* drag & drop images onto the canvas */
  ["dragenter", "dragover"].forEach(function (name) {
    viewport.addEventListener(name, function (ev) { ev.preventDefault(); viewport.classList.add("drag-over"); });
  });
  ["dragleave", "drop"].forEach(function (name) {
    viewport.addEventListener(name, function (ev) { ev.preventDefault(); viewport.classList.remove("drag-over"); });
  });
  viewport.addEventListener("drop", function (ev) {
    var files = ev.dataTransfer && ev.dataTransfer.files;
    if (!files || !files.length) return;
    var at = toWorld(ev.clientX, ev.clientY), placed = 0;
    Array.prototype.forEach.call(files, function (file) {
      if (/^image\//.test(file.type || "")) {
        importImageFile(file, { x: at.x + placed * 28, y: at.y + placed * 28 });
        placed += 1;
      }
    });
    if (!placed) setStatus("Drop an image file to add it to the design.");
  });

  /* paste: layer clipboard first, otherwise a pasted image; never hijack text editing */
  document.addEventListener("paste", function (ev) {
    var tag = (ev.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || ev.target.isContentEditable) return;
    if (readLayerClipboard()) { ev.preventDefault(); pasteLayer(); return; }
    var items = (ev.clipboardData && ev.clipboardData.items) || [];
    for (var i = 0; i < items.length; i++) {
      if (/^image\//.test(items[i].type || "")) {
        var file = items[i].getAsFile();
        if (file) { ev.preventDefault(); importImageFile(file); return; }
      }
    }
  });

  /* ---------- tools / header ---------- */
  function setTool(next) {
    tool = next;
    document.querySelectorAll(".tool[data-tool]").forEach(function (b) {
      b.classList.toggle("active", b.dataset.tool === next);
    });
    viewport.classList.toggle("tool-hand", next === "hand");
    viewport.classList.toggle("drawing", ["frame", "rect", "circle", "line", "text"].indexOf(next) >= 0);
    viewport.classList.toggle("commenting", next === "comment");
  }
  document.querySelectorAll(".tool[data-tool]").forEach(function (b) {
    b.addEventListener("click", function () { setTool(b.dataset.tool); });
  });
  $("btn-zoom-in").addEventListener("click", function () { zoomBy(1.2); });
  $("btn-zoom-out").addEventListener("click", function () { zoomBy(1 / 1.2); });
  $("btn-fit").addEventListener("click", fitToScreen);
  $("zoom-label").addEventListener("click", fitToScreen);
  $("btn-undo").addEventListener("click", undo);
  $("btn-redo").addEventListener("click", redo);
  $("btn-delete").addEventListener("click", deleteSelected);
  $("btn-multi-delete").addEventListener("click", deleteSelected);
  $("btn-duplicate").addEventListener("click", duplicateSelected);
  $("btn-multi-duplicate").addEventListener("click", duplicateSelected);
  $("btn-copy").addEventListener("click", copySelected);
  $("btn-dist-h").addEventListener("click", function () { distribute("h"); });
  $("btn-dist-v").addEventListener("click", function () { distribute("v"); });
  $("btn-group").addEventListener("click", groupSelected);
  $("btn-ungroup").addEventListener("click", ungroupSelected);
  $("btn-components").addEventListener("click", function () { openComponents(); });
  $("btn-save-component-multi").addEventListener("click", function () {
    var els = selEls();
    openComponents(els.length && els[0].groupId ? groupName(els[0].groupId) : "");
  });
  $("btn-save-component-single").addEventListener("click", function () {
    var e = selected(); openComponents(e ? e.name : "");
  });
  $("btn-component-save").addEventListener("click", function () {
    if (saveComponent($("component-name").value)) { $("component-name").value = ""; buildComponentLibrary(); }
  });
  $("component-name").addEventListener("keydown", function (ev) {
    if (ev.key === "Enter") $("btn-component-save").click();
    ev.stopPropagation();
  });
  $("btn-toggle-comments").addEventListener("click", function () {
    showComments = !showComments;
    this.classList.toggle("active", showComments);
    this.setAttribute("aria-pressed", String(showComments));
    if (!showComments) closeCommentEditor();
    renderComments();
    setStatus(showComments ? "Comment pins shown (" + doc.comments.length + ")." : "Comment pins hidden — they are still saved in the design.");
  });
  $("btn-comment-close").addEventListener("click", closeCommentEditor);
  $("btn-comment-save").addEventListener("click", function () {
    var c = commentById(activeCommentId); if (!c) return;
    var text = $("comment-text").value.trim();
    if (!text) { setStatus("Type a note first, or Delete the pin."); return; }
    if (text !== c.text) { pushHistory(); c.text = text; }
    activeCommentId = null; $("comment-editor").hidden = true;
    commit("Comment saved on the canvas — it travels with the design JSON.");
    toast("Comment saved.");
  });
  $("btn-comment-resolve").addEventListener("click", function () {
    var c = commentById(activeCommentId); if (!c) return;
    var text = $("comment-text").value.trim();
    pushHistory();
    if (text) c.text = text;
    c.resolved = !c.resolved;
    var wasResolved = c.resolved;
    activeCommentId = null; $("comment-editor").hidden = true;
    commit(wasResolved ? "Comment resolved." : "Comment reopened.");
  });
  $("btn-comment-delete").addEventListener("click", function () {
    var c = commentById(activeCommentId); if (!c) return;
    pushHistory();
    doc.comments = doc.comments.filter(function (x) { return x.id !== c.id; });
    activeCommentId = null; $("comment-editor").hidden = true;
    commit("Comment pin deleted.");
  });
  document.querySelectorAll("[data-align]").forEach(function (b) {
    b.addEventListener("click", function () { alignSelected(b.dataset.align); });
  });
  document.querySelectorAll("[data-text-align]").forEach(function (b) {
    b.addEventListener("click", function () {
      var e = selected(); if (!e) return;
      pushHistory(); e.textAlign = b.dataset.textAlign; commit();
    });
  });
  $("btn-image").addEventListener("click", function () { replaceImageId = null; $("file-image").click(); });
  $("btn-replace-image").addEventListener("click", function () {
    var e = selected(); replaceImageId = e ? e.id : null; $("file-image").click();
  });
  $("file-image").addEventListener("change", function (ev) {
    var file = ev.target.files[0]; ev.target.value = "";
    if (file) importImageFile(file);
    else replaceImageId = null;
  });
  $("doc-name").addEventListener("change", function (ev) {
    doc.name = ev.target.value.trim() || "Untitled design";
    ev.target.value = doc.name;
    autosave();
  });
  $("btn-panel-layers").addEventListener("click", function () {
    document.body.classList.toggle("show-layers");
    document.body.classList.remove("show-props");
  });
  $("btn-panel-props").addEventListener("click", function () {
    document.body.classList.toggle("show-props");
    document.body.classList.remove("show-layers");
  });

  /* presentation mode */
  function setPresenting(on) {
    document.body.classList.toggle("presenting", on);
    $("btn-exit-present").hidden = !on;
    if (on) { selectedIds = []; renderAll(); }
    requestAnimationFrame(fitToScreen);
    if (on) toast("Presentation mode — press Esc to exit.");
  }
  $("btn-present").addEventListener("click", function () { setPresenting(true); });
  $("btn-exit-present").addEventListener("click", function () { setPresenting(false); });

  /* ---------- export menu ---------- */
  var exportMenu = $("export-menu");
  function closeExportMenu() {
    exportMenu.hidden = true;
    $("btn-export").setAttribute("aria-expanded", "false");
  }
  $("btn-export").addEventListener("click", function (ev) {
    ev.stopPropagation();
    var open = exportMenu.hidden;
    exportMenu.hidden = !open;
    $("btn-export").setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", function (ev) {
    if (!exportMenu.hidden && !ev.target.closest(".export-wrap")) closeExportMenu();
  });
  exportMenu.addEventListener("click", function (ev) {
    var btn = ev.target.closest("[data-export]"); if (!btn) return;
    closeExportMenu();
    if (btn.dataset.export === "png") exportPNG(+btn.dataset.scale || 2);
    else if (btn.dataset.export === "svg") exportSVG();
    else if (btn.dataset.export === "pdf") exportPDF();
    else if (btn.dataset.export === "tokens") exportTokens();
    else exportJSON();
  });

  /* ---------- templates gallery ---------- */
  var TEMPLATE_META = [
    { key: "starter", title: "Welcome / landing hero", desc: "960 × 600 · dark hero + chart card" },
    { key: "mobile", title: "Mobile app screen", desc: "390 × 844 · phone UI" },
    { key: "landing", title: "Landing page hero", desc: "1280 × 720 · desktop" },
    { key: "instagram", title: "Instagram post", desc: "1080 × 1080 · square" },
    { key: "youtube", title: "YouTube thumbnail", desc: "1280 × 720 · bold type" },
    { key: "linkedin", title: "LinkedIn banner", desc: "1584 × 396 · profile-safe" },
    { key: "pricing", title: "Pricing cards", desc: "1200 × 800 · three tiers" },
    { key: "blank", title: "Blank canvas", desc: "800 × 600 · one empty frame" }
  ];
  function buildTemplateGallery() {
    var grid = $("template-grid");
    grid.innerHTML = "";
    TEMPLATE_META.forEach(function (meta) {
      var tpl = window.SKETCHLANE_TEMPLATES[meta.key]();
      var frame = tpl.elements.find(function (e) { return e.type === "frame"; }) || tpl.elements[0];
      var card = document.createElement("button");
      card.className = "template-card";
      card.dataset.template = meta.key;
      var preview = document.createElement("div");
      preview.className = "template-preview";
      preview.style.background = tpl.canvas.background;
      var mini = document.createElement("div");
      mini.className = "mini";
      mini.style.width = frame.width + "px";
      mini.style.height = frame.height + "px";
      var s = Math.min(238 / frame.width, 118 / frame.height);
      mini.style.left = "50%"; mini.style.top = "50%";
      mini.style.transform = "translate(-50%,-50%) scale(" + s + ")";
      mini.style.transformOrigin = "center";
      tpl.elements.forEach(function (e) {
        if (!e.visible) return;
        var node = elementNode(normalize({ elements: [e] }).elements[0]);
        node.style.left = (e.x - frame.x) + "px";
        node.style.top = (e.y - frame.y) + "px";
        node.style.boxShadow = "none";
        node.style.pointerEvents = "none";
        mini.appendChild(node);
      });
      preview.appendChild(mini);
      var label = document.createElement("div");
      label.className = "template-meta";
      label.innerHTML = "<strong></strong><span></span>";
      label.querySelector("strong").textContent = meta.title;
      label.querySelector("span").textContent = meta.desc;
      card.appendChild(preview);
      card.appendChild(label);
      card.addEventListener("click", function () { loadTemplate(meta.key); });
      grid.appendChild(card);
    });
  }
  function loadTemplate(key) {
    if (!window.SKETCHLANE_TEMPLATES[key]) return;
    pushHistory();
    loadDocument(window.SKETCHLANE_TEMPLATES[key](), "Template loaded. Everything is editable — make it yours.");
    closeModals();
    toast("Template loaded — undo brings your previous design back.");
  }
  function openModal(id) { $(id).hidden = false; }
  function closeModals() {
    $("templates-modal").hidden = true;
    $("shortcuts-modal").hidden = true;
    $("components-modal").hidden = true;
  }
  $("btn-templates").addEventListener("click", function () { buildTemplateGallery(); openModal("templates-modal"); });
  $("btn-empty-templates").addEventListener("click", function () { buildTemplateGallery(); openModal("templates-modal"); });
  $("btn-shortcuts").addEventListener("click", function () { openModal("shortcuts-modal"); });
  document.querySelectorAll("[data-close-modal]").forEach(function (b) {
    b.addEventListener("click", closeModals);
  });
  document.querySelectorAll(".modal-backdrop").forEach(function (backdrop) {
    backdrop.addEventListener("click", function (ev) { if (ev.target === backdrop) closeModals(); });
  });

  /* ---------- layers panel ---------- */
  $("layer-filter").addEventListener("input", renderLayers);
  layersEl.addEventListener("click", function (ev) {
    var li = ev.target.closest(".layer"); if (!li || !li.dataset.id) return;
    var id = li.dataset.id, e = byId(id); if (!e) return;
    var btn = ev.target.closest("button[data-act]");
    if (btn) {
      var act = btn.dataset.act;
      if (act === "up") moveLayer(id, 1);
      else if (act === "down") moveLayer(id, -1);
      else if (act === "vis") { pushHistory(); e.visible = !e.visible; commit(e.visible ? "Layer shown." : "Layer hidden."); }
      else if (act === "lock") { pushHistory(); e.locked = !e.locked; commit(e.locked ? "Layer locked." : "Layer unlocked."); }
      return;
    }
    if (ev.shiftKey) toggleSelection(id, ev.altKey);
    else setSelection([id], ev.altKey);
    renderAll();
  });
  layersEl.addEventListener("dblclick", function (ev) {
    var nameSpan = ev.target.closest(".layer-name"); if (!nameSpan) return;
    var li = ev.target.closest(".layer"), e = byId(li.dataset.id); if (!e) return;
    var input = document.createElement("input");
    input.value = e.name;
    nameSpan.textContent = ""; nameSpan.appendChild(input);
    input.focus(); input.select();
    function done(save) {
      if (save && input.value.trim() && input.value.trim() !== e.name) { pushHistory(); e.name = input.value.trim(); }
      commit();
    }
    input.addEventListener("blur", function () { done(true); });
    input.addEventListener("keydown", function (k) {
      if (k.key === "Enter") input.blur();
      if (k.key === "Escape") { input.value = e.name; input.blur(); }
      k.stopPropagation();
    });
  });

  /* ---------- properties panel ---------- */
  function bindProp(id, apply) {
    var input = $(id);
    input.addEventListener("focus", function () { if (selected()) pushHistory(); });
    input.addEventListener("input", function () {
      var e = selected(); if (!e) return;
      apply(e, input.value);
      renderCanvas(); renderLayers();
      if (id !== "p-name" && id !== "p-text") renderPropsLight(id);
      autosave();
    });
    input.addEventListener("change", function () {
      /* drop the focus snapshot if nothing actually changed */
      if (undoStack.length && undoStack[undoStack.length - 1] === JSON.stringify(doc)) {
        undoStack.pop(); syncHistoryButtons();
      }
      if (id === "p-fill" || id === "p-stroke") addRecent(input.value);
      renderAll(); autosave();
    });
  }
  function renderPropsLight(exceptId) {
    var e = selected(); if (!e) return;
    if (exceptId !== "p-fill-text") $("p-fill-text").value = e.fill;
    if (exceptId !== "p-stroke-text") $("p-stroke-text").value = e.stroke;
    $("p-opacity-out").textContent = Math.round(e.opacity * 100) + "%";
  }
  bindProp("p-name", function (e, v) { e.name = v; });
  bindProp("p-x", function (e, v) { e.x = +v || 0; });
  bindProp("p-y", function (e, v) { e.y = +v || 0; });
  bindProp("p-w", function (e, v) { e.width = Math.max(1, +v || 1); });
  bindProp("p-h", function (e, v) { e.height = Math.max(1, +v || 1); });
  bindProp("p-fill", function (e, v) { e.fill = v; });
  bindProp("p-fill-text", function (e, v) { if (/^#[0-9a-f]{3,8}$/i.test(v)) e.fill = v; });
  bindProp("p-stroke", function (e, v) { e.stroke = v; if (!e.strokeWidth) e.strokeWidth = 2; });
  bindProp("p-stroke-text", function (e, v) { if (/^#[0-9a-f]{3,8}$/i.test(v)) e.stroke = v; });
  bindProp("p-stroke-width", function (e, v) { e.strokeWidth = Math.max(0, +v || 0); });
  bindProp("p-radius", function (e, v) { e.radius = Math.max(0, +v || 0); });
  bindProp("p-opacity", function (e, v) { e.opacity = (+v || 0) / 100; });
  bindProp("p-text", function (e, v) { e.text = v; });
  bindProp("p-font-size", function (e, v) { e.fontSize = Math.max(6, +v || 16); });
  bindProp("p-font-weight", function (e, v) { e.fontWeight = +v || 400; });

  $("p-canvas-bg").addEventListener("input", function (ev) {
    doc.canvas.background = ev.target.value;
    $("p-canvas-bg-text").value = ev.target.value;
    renderCanvas(); autosave();
  });
  $("p-canvas-bg-text").addEventListener("change", function (ev) {
    if (/^#[0-9a-f]{3,8}$/i.test(ev.target.value)) {
      doc.canvas.background = ev.target.value;
      renderAll(); autosave();
    }
  });

  /* ---------- export / import ---------- */
  function download(filename, blob) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }
  function fileBase() { return (doc.name || "sketchlane-design").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "sketchlane-design"; }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }

  function toSVG() {
    var b = bounds(), pad = 24;
    var w = Math.ceil(b.width + pad * 2), h = Math.ceil(b.height + pad * 2);
    var parts = ['<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="' + (b.x - pad) + " " + (b.y - pad) + " " + w + " " + h + '">'];
    parts.push('<rect x="' + (b.x - pad) + '" y="' + (b.y - pad) + '" width="' + w + '" height="' + h + '" fill="' + esc(doc.canvas.background) + '"/>');
    doc.elements.filter(function (e) { return e.visible; }).forEach(function (e) {
      var common = ' opacity="' + e.opacity + '"';
      var stroke = e.strokeWidth > 0 ? ' stroke="' + esc(e.stroke) + '" stroke-width="' + e.strokeWidth + '"' : "";
      if (e.type === "circle") {
        parts.push('<ellipse cx="' + (e.x + e.width / 2) + '" cy="' + (e.y + e.height / 2) + '" rx="' + e.width / 2 + '" ry="' + e.height / 2 + '" fill="' + esc(e.fill) + '"' + stroke + common + "/>");
      } else if (e.type === "image") {
        if (e.src) {
          var clipId = "clip-" + esc(e.id);
          parts.push('<clipPath id="' + clipId + '"><rect x="' + e.x + '" y="' + e.y + '" width="' + e.width + '" height="' + e.height + '" rx="' + e.radius + '"/></clipPath>');
          parts.push('<image href="' + esc(e.src) + '" x="' + e.x + '" y="' + e.y + '" width="' + e.width + '" height="' + e.height + '" preserveAspectRatio="xMidYMid slice" clip-path="url(#' + clipId + ')"' + common + "/>");
          if (e.strokeWidth > 0) parts.push('<rect x="' + e.x + '" y="' + e.y + '" width="' + e.width + '" height="' + e.height + '" rx="' + e.radius + '" fill="none"' + stroke + common + "/>");
        }
      } else if (e.type === "line") {
        parts.push('<rect x="' + e.x + '" y="' + e.y + '" width="' + e.width + '" height="' + e.height + '" rx="' + Math.min(e.height / 2, 999) + '" fill="' + esc(e.strokeWidth ? e.stroke : e.fill) + '"' + common + "/>");
      } else if (e.type === "text") {
        var anchor = e.textAlign === "center" ? "middle" : e.textAlign === "right" ? "end" : "start";
        var tx = e.textAlign === "center" ? e.x + e.width / 2 : e.textAlign === "right" ? e.x + e.width : e.x;
        var lines = String(e.text).split("\n");
        var tspans = lines.map(function (line, i) {
          return '<tspan x="' + tx + '" dy="' + (i === 0 ? e.fontSize : e.fontSize * 1.18) + '">' + esc(line) + "</tspan>";
        }).join("");
        parts.push('<text font-family="Inter, system-ui, sans-serif" font-size="' + e.fontSize + '" font-weight="' + e.fontWeight + '" fill="' + esc(e.fill) + '" text-anchor="' + anchor + '"' + common + ">" + tspans + "</text>");
      } else {
        parts.push('<rect x="' + e.x + '" y="' + e.y + '" width="' + e.width + '" height="' + e.height + '" rx="' + e.radius + '" fill="' + esc(e.fill) + '"' + stroke + common + "/>");
      }
    });
    parts.push("</svg>");
    return parts.join("\n");
  }

  function exportJSON() {
    download(fileBase() + ".sketchlane.json", new Blob([JSON.stringify(doc, null, 2)], { type: "application/json" }));
    setStatus("Exported open design JSON — agents and scripts can read and edit this file.");
    toast("Design JSON exported.");
  }
  function exportSVG() {
    download(fileBase() + ".svg", new Blob([toSVG()], { type: "image/svg+xml" }));
    setStatus("Exported SVG.");
    toast("SVG exported.");
  }
  function exportPNG(scale) {
    scale = [1, 2, 3].indexOf(scale) >= 0 ? scale : 2;
    var img = new Image();
    var url = URL.createObjectURL(new Blob([toSVG()], { type: "image/svg+xml;charset=utf-8" }));
    img.onload = function () {
      var canvas = document.createElement("canvas");
      canvas.width = img.width * scale; canvas.height = img.height * scale;
      var ctx = canvas.getContext("2d");
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      canvas.toBlob(function (blob) {
        if (blob) {
          download(fileBase() + (scale > 1 ? "@" + scale + "x" : "") + ".png", blob);
          setStatus("Exported PNG at " + scale + "× (" + canvas.width + "×" + canvas.height + "px).");
          toast("PNG exported at " + scale + "×.");
        }
      }, "image/png");
    };
    img.onerror = function () { URL.revokeObjectURL(url); setStatus("PNG export failed in this browser — SVG export still works."); };
    img.src = url;
  }
  /* PDF: the design rendered once, embedded as a JPEG page — no libraries.
     Page size matches the design bounds (points = canvas units). */
  function exportPDF() {
    var b = bounds(), pad = 24;
    var pageW = Math.round(b.width + pad * 2), pageH = Math.round(b.height + pad * 2);
    var img = new Image();
    var url = URL.createObjectURL(new Blob([toSVG()], { type: "image/svg+xml;charset=utf-8" }));
    img.onload = function () {
      var scale = Math.min(2, 4000 / Math.max(pageW, pageH));
      var canvas = document.createElement("canvas");
      canvas.width = Math.round(pageW * scale); canvas.height = Math.round(pageH * scale);
      var ctx = canvas.getContext("2d");
      ctx.fillStyle = doc.canvas.background; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      var jpeg = atob(canvas.toDataURL("image/jpeg", 0.92).split(",")[1]);
      var jpegBytes = new Uint8Array(jpeg.length);
      for (var i = 0; i < jpeg.length; i++) jpegBytes[i] = jpeg.charCodeAt(i);
      var enc = new TextEncoder();
      var content = "q " + pageW + " 0 0 " + pageH + " 0 0 cm /Im0 Do Q";
      var objects = [
        "<< /Type /Catalog /Pages 2 0 R >>",
        "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pageW + " " + pageH + "] " +
          "/Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>",
        null, /* image stream */
        null  /* content stream */
      ];
      var parts = [], offsets = [], length = 0;
      function push(bytes) { parts.push(bytes); length += bytes.length; }
      push(enc.encode("%PDF-1.4\n% Sketchlane Studio — " + fileBase() + "\n"));
      objects.forEach(function (body, idx) {
        offsets[idx] = length;
        if (idx === 3) {
          push(enc.encode("4 0 obj\n<< /Type /XObject /Subtype /Image /Width " + canvas.width +
            " /Height " + canvas.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 " +
            "/Filter /DCTDecode /Length " + jpegBytes.length + " >>\nstream\n"));
          push(jpegBytes);
          push(enc.encode("\nendstream\nendobj\n"));
        } else if (idx === 4) {
          push(enc.encode("5 0 obj\n<< /Length " + content.length + " >>\nstream\n" + content + "\nendstream\nendobj\n"));
        } else {
          push(enc.encode((idx + 1) + " 0 obj\n" + body + "\nendobj\n"));
        }
      });
      var xrefAt = length;
      var xref = "xref\n0 6\n0000000000 65535 f \n";
      offsets.forEach(function (off) { xref += String(off).padStart(10, "0") + " 00000 n \n"; });
      xref += "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + xrefAt + "\n%%EOF\n";
      push(enc.encode(xref));
      download(fileBase() + ".pdf", new Blob(parts, { type: "application/pdf" }));
      setStatus("Exported PDF (" + pageW + "×" + pageH + "pt page) — comment pins are not included.");
      toast("PDF exported.");
    };
    img.onerror = function () { URL.revokeObjectURL(url); setStatus("PDF export failed in this browser — PNG/SVG export still works."); };
    img.src = url;
  }

  /* CSS design tokens: the colours, type sizes and radii this design uses. */
  function cssTokens() {
    var colorCount = {}, fontSizes = {}, radii = {}, weights = {};
    function addColor(c) {
      if (/^#[0-9a-f]{3,8}$/i.test(c || "")) {
        var k = c.toLowerCase(); colorCount[k] = (colorCount[k] || 0) + 1;
      }
    }
    doc.elements.filter(function (e) { return e.visible; }).forEach(function (e) {
      addColor(e.fill);
      if (e.strokeWidth > 0) addColor(e.stroke);
      if (e.type === "text") { fontSizes[e.fontSize] = true; weights[e.fontWeight] = true; }
      if (e.radius > 0) radii[e.radius] = true;
    });
    var colors = Object.keys(colorCount).sort(function (a, b2) { return colorCount[b2] - colorCount[a]; });
    var lines = [
      "/* Design tokens exported from Sketchlane Studio — " + doc.name + " */",
      "/* Colours are ordered by how often the design uses them. */",
      ":root {",
      "  --color-canvas: " + doc.canvas.background + ";"
    ];
    colors.forEach(function (c, i) { lines.push("  --color-" + (i + 1) + ": " + c + "; /* used " + colorCount[c] + "× */"); });
    Object.keys(fontSizes).map(Number).sort(function (a, b2) { return a - b2; })
      .forEach(function (v, i) { lines.push("  --font-size-" + (i + 1) + ": " + v + "px;"); });
    Object.keys(weights).map(Number).sort(function (a, b2) { return a - b2; })
      .forEach(function (v, i) { lines.push("  --font-weight-" + (i + 1) + ": " + v + ";"); });
    Object.keys(radii).map(Number).sort(function (a, b2) { return a - b2; })
      .forEach(function (v, i) { lines.push("  --radius-" + (i + 1) + ": " + v + "px;"); });
    lines.push("}", "", ".sketchlane-canvas { background: var(--color-canvas); }", "");
    return lines.join("\n");
  }
  function exportTokens() {
    download(fileBase() + "-tokens.css", new Blob([cssTokens()], { type: "text/css" }));
    setStatus("Exported CSS design tokens — colours, font sizes/weights and radii this design actually uses.");
    toast("CSS tokens exported.");
  }
  $("btn-import").addEventListener("click", function () { $("file-import").click(); });
  $("file-import").addEventListener("change", function (ev) {
    var file = ev.target.files[0];
    ev.target.value = "";
    if (!file) return;
    file.text().then(function (text) {
      try {
        pushHistory();
        loadDocument(JSON.parse(text), "Imported “" + file.name + "”.");
        toast("Design imported.");
      } catch (err) {
        setStatus("Import failed: " + err.message);
      }
    });
  });

  /* ---------- keyboard ---------- */
  document.addEventListener("keydown", function (ev) {
    var tag = (ev.target.tagName || "").toLowerCase();
    var typing = tag === "input" || tag === "textarea" || tag === "select" || ev.target.isContentEditable;
    if (ev.key === "Escape") {
      if (!$("comment-editor").hidden) { closeCommentEditor(); return; }
      if (!$("templates-modal").hidden || !$("shortcuts-modal").hidden || !$("components-modal").hidden) { closeModals(); return; }
      if (!exportMenu.hidden) { closeExportMenu(); return; }
      if (document.body.classList.contains("presenting")) { setPresenting(false); return; }
      if (!typing && selectedIds.length) { selectedIds = []; renderAll(); }
      return;
    }
    if (ev.code === "Space" && !typing) { spaceDown = true; viewport.classList.add("panning"); ev.preventDefault(); return; }
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "s") { ev.preventDefault(); exportJSON(); return; }
    if (typing) return;
    var key = ev.key.toLowerCase();
    if ((ev.ctrlKey || ev.metaKey) && key === "z" && !ev.shiftKey) { ev.preventDefault(); undo(); }
    else if ((ev.ctrlKey || ev.metaKey) && (key === "y" || (key === "z" && ev.shiftKey))) { ev.preventDefault(); redo(); }
    else if ((ev.ctrlKey || ev.metaKey) && key === "g") {
      ev.preventDefault();
      if (ev.shiftKey) ungroupSelected(); else groupSelected();
    }
    else if ((ev.ctrlKey || ev.metaKey) && key === "d") { ev.preventDefault(); duplicateSelected(); }
    else if ((ev.ctrlKey || ev.metaKey) && key === "c") { if (selEls().length) { ev.preventDefault(); copySelected(); } }
    else if ((ev.ctrlKey || ev.metaKey) && key === "a") {
      ev.preventDefault();
      setSelection(doc.elements.filter(function (e) { return e.visible && !e.locked; }).map(function (e) { return e.id; }));
      renderAll();
      setStatus(selEls().length + " layers selected.");
    }
    else if (ev.key === "Delete" || ev.key === "Backspace") { ev.preventDefault(); deleteSelected(); }
    else if (key === "v") setTool("select");
    else if (key === "h") setTool("hand");
    else if (key === "f") setTool("frame");
    else if (key === "r") setTool("rect");
    else if (key === "o") setTool("circle");
    else if (key === "l") setTool("line");
    else if (key === "t") setTool("text");
    else if (key === "c" && !ev.ctrlKey && !ev.metaKey) setTool("comment");
    else if (key === "p") setPresenting(!document.body.classList.contains("presenting"));
    else if (ev.key === "?") { openModal("shortcuts-modal"); }
    else if (ev.key === "!" || (ev.shiftKey && ev.key === "1")) fitToScreen();
    else if (ev.key.indexOf("Arrow") === 0 && selEls().length) {
      ev.preventDefault();
      var step = ev.shiftKey ? 10 : 1;
      pushHistory();
      selEls().forEach(function (e) {
        if (ev.key === "ArrowLeft") e.x -= step;
        if (ev.key === "ArrowRight") e.x += step;
        if (ev.key === "ArrowUp") e.y -= step;
        if (ev.key === "ArrowDown") e.y += step;
      });
      commit();
    }
  });
  document.addEventListener("keyup", function (ev) {
    if (ev.code === "Space") { spaceDown = false; viewport.classList.remove("panning"); }
  });
  window.addEventListener("resize", applyView);

  /* ---------- boot ---------- */
  function isOldStarter(d) {
    return d && d.name === "Welcome to Sketchlane" && Array.isArray(d.elements) &&
      d.elements.some(function (e) { return e.name === "Glow" && e.y < 0; });
  }
  var restored = null;
  try { restored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); } catch (err) { restored = null; }
  if (restored && Array.isArray(restored.elements) && restored.elements.length && !isOldStarter(restored)) {
    loadDocument(restored, "Welcome back — restored your autosaved design from this browser.");
  } else {
    loadDocument(window.SKETCHLANE_TEMPLATES.starter(),
      "Starter design loaded. Shift-click multi-selects, Ctrl+G groups, C drops a comment pin, P presents.");
  }
  syncHistoryButtons();

  /* Small public surface for scripts, agents, and QA. */
  window.SKETCHLANE_APP = {
    version: VERSION,
    getDocument: function () { return clone(doc); },
    loadTemplate: loadTemplate,
    getSelection: function () { return selectedIds.slice(); },
    groupSelected: groupSelected,
    ungroupSelected: ungroupSelected,
    getComments: function () { return clone(doc.comments || []); },
    listComponents: function () { return loadComponents().map(function (c) { return c.name; }); },
    cssTokens: cssTokens
  };
})();
