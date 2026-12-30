/* Sketchlane Studio — local-first design editor.
   Vanilla JS, no dependencies. Document model = open "sketchlane" JSON format
   (docs/design-format.md), so AI agents and scripts can read/write designs. */
(function () {
  "use strict";

  var STORAGE_KEY = "sketchlane-doc-v1";
  var CLIPBOARD_KEY = "sketchlane-clipboard-v1";
  var MAX_IMAGE_PX = 1600;
  var layerClipboard = null, pasteCount = 0, replaceImageId = null;
  var $ = function (id) { return document.getElementById(id); };
  var viewport = $("viewport"), world = $("world"), layersEl = $("layers");
  var statusEl = $("status"), saveStateEl = $("save-state");

  var doc = null;            // current document
  var selectedId = null;
  var tool = "select";
  var view = { x: 60, y: 40, scale: 0.8 };  // pan offset (px) + zoom
  var undoStack = [], redoStack = [];
  var spaceDown = false;
  var drag = null;           // active pointer interaction
  var uidCounter = 0;

  function uid() { return "el-" + Date.now().toString(36) + "-" + (++uidCounter); }
  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function byId(id) { return doc.elements.find(function (e) { return e.id === id; }) || null; }
  function selected() { return selectedId ? byId(selectedId) : null; }
  function setStatus(msg) { statusEl.textContent = msg; }

  /* ---------- document load / save ---------- */
  function normalize(raw) {
    if (!raw || !Array.isArray(raw.elements)) throw new Error("Not a Sketchlane design file.");
    var d = {
      format: "sketchlane", version: 1,
      name: typeof raw.name === "string" && raw.name ? raw.name : "Untitled design",
      canvas: { background: (raw.canvas && raw.canvas.background) || "#e8eaed" },
      elements: raw.elements.map(function (e) {
        return {
          id: e.id || uid(), type: ["frame", "rect", "circle", "line", "text", "image"].indexOf(e.type) >= 0 ? e.type : "rect",
          name: e.name || e.type || "Element",
          x: +e.x || 0, y: +e.y || 0,
          width: Math.max(1, +e.width || 100), height: Math.max(1, +e.height || 100),
          fill: e.fill || "#ffffff", stroke: e.stroke || "#111827",
          strokeWidth: +e.strokeWidth || 0,
          opacity: e.opacity == null ? 1 : Math.min(1, Math.max(0, +e.opacity)),
          radius: +e.radius || 0, text: e.text || "",
          fontSize: +e.fontSize || 16, fontWeight: +e.fontWeight || 400,
          visible: e.visible !== false, locked: !!e.locked,
          src: (typeof e.src === "string" && /^data:image\//.test(e.src)) ? e.src : ""
        };
      })
    };
    return d;
  }

  function loadDocument(raw, message) {
    doc = normalize(clone(raw));
    selectedId = null;
    $("doc-name").value = doc.name;
    renderAll();
    fitToScreen();
    autosave();
    if (message) setStatus(message);
  }

  function autosave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(doc));
      saveStateEl.textContent = "Local-first · autosaved " + new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch (err) {
      saveStateEl.textContent = "Autosave full — export JSON to keep this design";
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
  function undo() {
    if (!undoStack.length) return;
    redoStack.push(JSON.stringify(doc));
    doc = normalize(JSON.parse(undoStack.pop()));
    if (!byId(selectedId)) selectedId = null;
    $("doc-name").value = doc.name;
    renderAll(); autosave(); syncHistoryButtons();
    setStatus("Undone.");
  }
  function redo() {
    if (!redoStack.length) return;
    undoStack.push(JSON.stringify(doc));
    doc = normalize(JSON.parse(redoStack.pop()));
    if (!byId(selectedId)) selectedId = null;
    $("doc-name").value = doc.name;
    renderAll(); autosave(); syncHistoryButtons();
    setStatus("Redone.");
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
        node.textContent = "▣ Image";
        node.style.display = "flex"; node.style.alignItems = "center"; node.style.justifyContent = "center";
        node.style.color = "#64748b"; node.style.fontSize = "15px";
      }
    } else if (e.type === "text") {
      node.textContent = e.text;
      node.style.color = e.fill;
      node.style.fontSize = e.fontSize + "px";
      node.style.fontWeight = e.fontWeight;
      if (e.name.toLowerCase().indexOf("button") >= 0 || e.name.toLowerCase().indexOf("label") >= 0 || e.name.toLowerCase().indexOf("cta") >= 0) {
        node.style.textAlign = "center";
      }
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
    renderSelection();
  }

  var HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
  function renderSelection() {
    var old = $("selection-box");
    if (old) old.remove();
    var e = selected();
    if (!e || !e.visible) return;
    var box = document.createElement("div");
    box.id = "selection-box";
    box.style.left = e.x + "px"; box.style.top = e.y + "px";
    box.style.width = e.width + "px"; box.style.height = e.height + "px";
    var size = 10 / view.scale;
    HANDLES.forEach(function (h) {
      var handle = document.createElement("div");
      handle.className = "handle"; handle.dataset.handle = h;
      handle.style.width = size + "px"; handle.style.height = size + "px";
      var hx = h.indexOf("w") >= 0 ? -size / 2 : h.indexOf("e") >= 0 ? e.width - size / 2 : e.width / 2 - size / 2;
      var hy = h.indexOf("n") >= 0 ? -size / 2 : h.indexOf("s") >= 0 ? e.height - size / 2 : e.height / 2 - size / 2;
      handle.style.left = hx + "px"; handle.style.top = hy + "px";
      handle.style.cursor = h + "-resize";
      box.appendChild(handle);
    });
    world.appendChild(box);
  }

  var ICONS = { frame: "▭", rect: "■", circle: "●", line: "╱", text: "T", image: "▣" };
  function renderLayers() {
    layersEl.innerHTML = "";
    doc.elements.slice().reverse().forEach(function (e) {
      var li = document.createElement("li");
      li.className = "layer" + (e.id === selectedId ? " selected" : "") + (e.visible ? "" : " hidden-layer");
      li.dataset.id = e.id;
      li.innerHTML =
        '<span class="layer-icon">' + (ICONS[e.type] || "■") + "</span>" +
        '<span class="layer-name" title="Double-click to rename"></span>' +
        '<button data-act="up" title="Bring forward">↑</button>' +
        '<button data-act="down" title="Send backward">↓</button>' +
        '<button data-act="vis" title="Toggle visibility">' + (e.visible ? "◉" : "○") + "</button>" +
        '<button data-act="lock" title="Toggle lock">' + (e.locked ? "🔒" : "🔓") + "</button>";
      li.querySelector(".layer-name").textContent = e.name;
      layersEl.appendChild(li);
    });
    if (!doc.elements.length) layersEl.innerHTML = '<li class="layer"><span class="layer-name">No elements yet</span></li>';
  }

  function renderProps() {
    var e = selected();
    $("no-selection").hidden = !!e;
    $("props").hidden = !e;
    $("p-canvas-bg").value = toHex(doc.canvas.background);
    $("p-canvas-bg-text").value = doc.canvas.background;
    if (!e) return;
    $("p-name").value = e.name;
    $("p-x").value = Math.round(e.x); $("p-y").value = Math.round(e.y);
    $("p-w").value = Math.round(e.width); $("p-h").value = Math.round(e.height);
    $("p-fill").value = toHex(e.fill); $("p-fill-text").value = e.fill;
    $("p-stroke").value = toHex(e.stroke); $("p-stroke-text").value = e.stroke;
    $("p-stroke-width").value = e.strokeWidth;
    $("p-radius").value = e.radius;
    $("p-opacity").value = Math.round(e.opacity * 100);
    $("p-opacity-out").textContent = Math.round(e.opacity * 100) + "%";
    $("text-props").style.display = e.type === "text" ? "" : "none";
    $("image-props").hidden = e.type !== "image";
    if (e.type === "text") {
      $("p-text").value = e.text;
      $("p-font-size").value = e.fontSize;
      $("p-font-weight").value = String(e.fontWeight);
    }
  }

  function toHex(color) {
    if (/^#[0-9a-f]{6}$/i.test(color || "")) return color;
    if (/^#[0-9a-f]{3}$/i.test(color || "")) return "#" + color.slice(1).split("").map(function (c) { return c + c; }).join("");
    return "#ffffff";
  }

  function renderAll() { renderCanvas(); renderLayers(); renderProps(); applyView(); }
  function commit(message) { renderAll(); autosave(); if (message) setStatus(message); }

  /* ---------- view helpers ---------- */
  function toWorld(clientX, clientY) {
    var r = viewport.getBoundingClientRect();
    return { x: (clientX - r.left - view.x) / view.scale, y: (clientY - r.top - view.y) / view.scale };
  }
  function bounds() {
    var vis = doc.elements.filter(function (e) { return e.visible; });
    if (!vis.length) return { x: 0, y: 0, width: 800, height: 600 };
    var x1 = Math.min.apply(null, vis.map(function (e) { return e.x; }));
    var y1 = Math.min.apply(null, vis.map(function (e) { return e.y; }));
    var x2 = Math.max.apply(null, vis.map(function (e) { return e.x + e.width; }));
    var y2 = Math.max.apply(null, vis.map(function (e) { return e.y + e.height; }));
    return { x: x1, y: y1, width: Math.max(1, x2 - x1), height: Math.max(1, y2 - y1) };
  }
  function fitToScreen() {
    var b = bounds(), r = viewport.getBoundingClientRect();
    if (r.width < 50) return;
    view.scale = Math.min(1.4, Math.max(0.1, Math.min((r.width - 90) / b.width, (r.height - 90) / b.height)));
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
    circle: { name: "Circle", fill: "#f59e0b", radius: 0 },
    line: { name: "Line", fill: "#111827", stroke: "#111827", strokeWidth: 4, radius: 0 },
    text: { name: "Text", fill: "#111827", radius: 0, text: "Type something", fontSize: 28, fontWeight: 600 },
    image: { name: "Image", fill: "#e2e8f0", radius: 12 }
  };
  function createElement(type, x, y, width, height) {
    var d = DEFAULTS[type];
    var e = {
      id: uid(), type: type, name: d.name, x: x, y: y,
      width: Math.max(2, width), height: type === "line" ? Math.max(2, height) : Math.max(2, height),
      fill: d.fill, stroke: d.stroke || "#111827", strokeWidth: d.strokeWidth || 0,
      opacity: 1, radius: d.radius || 0, text: d.text || "",
      fontSize: d.fontSize || 16, fontWeight: d.fontWeight || 400,
      visible: true, locked: false, src: ""
    };
    doc.elements.push(e);
    selectedId = e.id;
    return e;
  }
  function deleteSelected() {
    var e = selected(); if (!e) return;
    pushHistory();
    doc.elements = doc.elements.filter(function (x) { return x.id !== e.id; });
    selectedId = null;
    commit("Deleted “" + e.name + "”.");
  }
  function duplicateSelected() {
    var e = selected(); if (!e) return;
    pushHistory();
    var copy = clone(e);
    copy.id = uid(); copy.name = e.name + " copy"; copy.x += 24; copy.y += 24; copy.locked = false;
    doc.elements.push(copy);
    selectedId = copy.id;
    commit("Duplicated “" + e.name + "”.");
  }
  function moveLayer(id, dir) { // dir +1 = bring forward (toward top)
    var i = doc.elements.findIndex(function (e) { return e.id === id; });
    var j = i + dir;
    if (i < 0 || j < 0 || j >= doc.elements.length) return;
    pushHistory();
    var tmp = doc.elements[i]; doc.elements[i] = doc.elements[j]; doc.elements[j] = tmp;
    commit();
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
      selectedId = target.id; replaceImageId = null;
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

  /* ---------- copy / paste layers ---------- */
  function copySelected() {
    var e = selected(); if (!e) { setStatus("Select a layer first, then Ctrl+C."); return false; }
    layerClipboard = clone(e); pasteCount = 0;
    var payload = JSON.stringify({ format: "sketchlane-element", version: 1, element: e });
    try { localStorage.setItem(CLIPBOARD_KEY, payload); } catch (err) { /* image layers may exceed quota; in-memory copy still works */ }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(payload).catch(function () { /* internal clipboard still works */ });
    }
    setStatus("Copied “" + e.name + "” — Ctrl+V pastes it here or in another design.");
    return true;
  }
  function readLayerClipboard() {
    if (layerClipboard) return layerClipboard;
    try {
      var raw = JSON.parse(localStorage.getItem(CLIPBOARD_KEY) || "null");
      if (raw && raw.format === "sketchlane-element" && raw.element) return raw.element;
    } catch (err) { /* ignore */ }
    return null;
  }
  function pasteLayer() {
    var srcEl = readLayerClipboard(); if (!srcEl) return false;
    pushHistory();
    pasteCount += 1;
    var copy = normalize({ elements: [clone(srcEl)] }).elements[0];
    copy.id = uid(); copy.locked = false; copy.visible = true;
    copy.x += 24 * pasteCount; copy.y += 24 * pasteCount;
    doc.elements.push(copy);
    selectedId = copy.id;
    commit("Pasted “" + copy.name + "”.");
    return true;
  }

  /* ---------- align tools ---------- */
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
    var x1 = Math.min.apply(null, others.map(function (x) { return x.x; }));
    var y1 = Math.min.apply(null, others.map(function (x) { return x.y; }));
    var x2 = Math.max.apply(null, others.map(function (x) { return x.x + x.width; }));
    var y2 = Math.max.apply(null, others.map(function (x) { return x.y + x.height; }));
    return { box: { x: x1, y: y1, width: x2 - x1, height: y2 - y1 }, label: "the canvas" };
  }
  function alignSelected(mode) {
    var e = selected(); if (!e) return;
    var ref = alignReference(e);
    if (!ref) { setStatus("Nothing to align to yet — add a frame first."); return; }
    var b = ref.box, nx = e.x, ny = e.y;
    if (mode === "left") nx = b.x;
    else if (mode === "center") nx = b.x + (b.width - e.width) / 2;
    else if (mode === "right") nx = b.x + b.width - e.width;
    else if (mode === "top") ny = b.y;
    else if (mode === "middle") ny = b.y + (b.height - e.height) / 2;
    else if (mode === "bottom") ny = b.y + b.height - e.height;
    if (Math.round(nx) === Math.round(e.x) && Math.round(ny) === Math.round(e.y)) {
      setStatus("Already aligned to " + ref.label + "."); return;
    }
    pushHistory();
    e.x = Math.round(nx); e.y = Math.round(ny);
    commit("Aligned “" + e.name + "” to " + ref.label + ".");
  }

  /* ---------- pointer interaction ---------- */
  viewport.addEventListener("pointerdown", function (ev) {
    viewport.setPointerCapture(ev.pointerId);
    var start = toWorld(ev.clientX, ev.clientY);
    var handle = ev.target.closest ? ev.target.closest(".handle") : null;
    var elNode = ev.target.closest ? ev.target.closest(".el") : null;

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
        selectedId = e.id;
        drag = { kind: "move", start: start, orig: clone(e), pushed: false };
        renderAll();
        return;
      }
    }
    selectedId = null;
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
      var e = selected(); if (!e) return;
      if (!drag.pushed) { pushHistory(); drag.pushed = true; }
      e.x = drag.orig.x + (p.x - drag.start.x);
      e.y = drag.orig.y + (p.y - drag.start.y);
      renderCanvas(); renderProps();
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
      if (d && !drag.moved) { // simple click: give it a sensible default size
        if (d.type === "text") { d.width = 320; d.height = 44; }
        else if (d.type === "frame") { d.width = 390; d.height = 844; }
        else if (d.type === "line") { d.width = 240; d.height = 4; }
        else { d.width = 180; d.height = 140; }
      }
      setTool("select");
      commit(d ? "Added " + d.name.toLowerCase() + ". Drag to move, use handles to resize." : "");
    } else if (drag.kind === "move" || drag.kind === "resize") {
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
    selectedId = node.dataset.id;
    renderAll();
    var ta = $("p-text"); ta.focus(); ta.select();
    setStatus("Editing text in the Properties panel.");
  });

  viewport.addEventListener("wheel", function (ev) {
    ev.preventDefault();
    zoomBy(ev.deltaY < 0 ? 1.1 : 1 / 1.1, ev.clientX, ev.clientY);
  }, { passive: false });

  /* ---------- tools / toolbar ---------- */
  function setTool(next) {
    tool = next;
    document.querySelectorAll(".tool").forEach(function (b) { b.classList.toggle("active", b.dataset.tool === next); });
    viewport.classList.toggle("tool-hand", next === "hand");
    viewport.classList.toggle("drawing", ["frame", "rect", "circle", "line", "text"].indexOf(next) >= 0);
  }
  document.querySelectorAll(".tool").forEach(function (b) {
    b.addEventListener("click", function () { setTool(b.dataset.tool); });
  });
  $("btn-zoom-in").addEventListener("click", function () { zoomBy(1.2); });
  $("btn-zoom-out").addEventListener("click", function () { zoomBy(1 / 1.2); });
  $("btn-fit").addEventListener("click", fitToScreen);
  $("btn-undo").addEventListener("click", undo);
  $("btn-redo").addEventListener("click", redo);
  $("btn-delete").addEventListener("click", deleteSelected);
  $("btn-duplicate").addEventListener("click", duplicateSelected);
  $("btn-copy").addEventListener("click", copySelected);
  document.querySelectorAll("[data-align]").forEach(function (b) {
    b.addEventListener("click", function () { alignSelected(b.dataset.align); });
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

  $("template-select").addEventListener("change", function (ev) {
    var key = ev.target.value;
    ev.target.value = "";
    if (!key || !window.SKETCHLANE_TEMPLATES[key]) return;
    pushHistory();
    loadDocument(window.SKETCHLANE_TEMPLATES[key](), "Template loaded. Everything is editable — make it yours.");
  });

  $("doc-name").addEventListener("change", function (ev) {
    doc.name = ev.target.value.trim() || "Untitled design";
    ev.target.value = doc.name;
    autosave();
  });

  /* ---------- layers panel ---------- */
  layersEl.addEventListener("click", function (ev) {
    var li = ev.target.closest(".layer"); if (!li || !li.dataset.id) return;
    var id = li.dataset.id, e = byId(id); if (!e) return;
    var btn = ev.target.closest("button[data-act]");
    if (btn) {
      var act = btn.dataset.act;
      if (act === "up") moveLayer(id, 1);
      else if (act === "down") moveLayer(id, -1);
      else if (act === "vis") { pushHistory(); e.visible = !e.visible; commit(); }
      else if (act === "lock") { pushHistory(); e.locked = !e.locked; commit(e.locked ? "Layer locked." : "Layer unlocked."); }
      return;
    }
    selectedId = id;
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
      if (save && input.value.trim()) { pushHistory(); e.name = input.value.trim(); }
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
    input.addEventListener("change", function () { renderAll(); autosave(); });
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
        var lines = String(e.text).split("\n");
        var tspans = lines.map(function (line, i) {
          return '<tspan x="' + e.x + '" dy="' + (i === 0 ? e.fontSize : e.fontSize * 1.2) + '">' + esc(line) + "</tspan>";
        }).join("");
        parts.push('<text font-family="Inter, system-ui, sans-serif" font-size="' + e.fontSize + '" font-weight="' + e.fontWeight + '" fill="' + esc(e.fill) + '"' + common + ">" + tspans + "</text>");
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
  }
  function exportSVG() {
    download(fileBase() + ".svg", new Blob([toSVG()], { type: "image/svg+xml" }));
    setStatus("Exported SVG.");
  }
  function exportPNG() {
    var svg = toSVG();
    var img = new Image();
    var url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
    img.onload = function () {
      var scale = 2;
      var canvas = document.createElement("canvas");
      canvas.width = img.width * scale; canvas.height = img.height * scale;
      var ctx = canvas.getContext("2d");
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      canvas.toBlob(function (blob) {
        if (blob) { download(fileBase() + ".png", blob); setStatus("Exported PNG at 2×."); }
      }, "image/png");
    };
    img.onerror = function () { URL.revokeObjectURL(url); setStatus("PNG export failed in this browser — SVG export still works."); };
    img.src = url;
  }
  $("btn-export-json").addEventListener("click", exportJSON);
  $("btn-export-svg").addEventListener("click", exportSVG);
  $("btn-export-png").addEventListener("click", exportPNG);
  $("btn-import").addEventListener("click", function () { $("file-import").click(); });
  $("file-import").addEventListener("change", function (ev) {
    var file = ev.target.files[0];
    ev.target.value = "";
    if (!file) return;
    file.text().then(function (text) {
      try {
        pushHistory();
        loadDocument(JSON.parse(text), "Imported “" + file.name + "”.");
      } catch (err) {
        setStatus("Import failed: " + err.message);
      }
    });
  });

  /* ---------- keyboard ---------- */
  document.addEventListener("keydown", function (ev) {
    var tag = (ev.target.tagName || "").toLowerCase();
    var typing = tag === "input" || tag === "textarea" || tag === "select" || ev.target.isContentEditable;
    if (ev.code === "Space" && !typing) { spaceDown = true; viewport.classList.add("panning"); ev.preventDefault(); return; }
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "s") { ev.preventDefault(); exportJSON(); return; }
    if (typing) return;
    var key = ev.key.toLowerCase();
    if ((ev.ctrlKey || ev.metaKey) && key === "z" && !ev.shiftKey) { ev.preventDefault(); undo(); }
    else if ((ev.ctrlKey || ev.metaKey) && (key === "y" || (key === "z" && ev.shiftKey))) { ev.preventDefault(); redo(); }
    else if ((ev.ctrlKey || ev.metaKey) && key === "d") { ev.preventDefault(); duplicateSelected(); }
    else if ((ev.ctrlKey || ev.metaKey) && key === "c") { if (selected()) { ev.preventDefault(); copySelected(); } }
    else if (ev.key === "Delete" || ev.key === "Backspace") { ev.preventDefault(); deleteSelected(); }
    else if (key === "v") setTool("select");
    else if (key === "h") setTool("hand");
    else if (key === "f") setTool("frame");
    else if (key === "r") setTool("rect");
    else if (key === "o") setTool("circle");
    else if (key === "l") setTool("line");
    else if (key === "t") setTool("text");
    else if (ev.key.indexOf("Arrow") === 0 && selected()) {
      ev.preventDefault();
      var step = ev.shiftKey ? 10 : 1, e = selected();
      pushHistory();
      if (ev.key === "ArrowLeft") e.x -= step;
      if (ev.key === "ArrowRight") e.x += step;
      if (ev.key === "ArrowUp") e.y -= step;
      if (ev.key === "ArrowDown") e.y += step;
      commit();
    }
  });
  document.addEventListener("keyup", function (ev) {
    if (ev.code === "Space") { spaceDown = false; viewport.classList.remove("panning"); }
  });
  window.addEventListener("resize", applyView);

  /* ---------- boot ---------- */
  var restored = null;
  try { restored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); } catch (err) { restored = null; }
  if (restored && Array.isArray(restored.elements) && restored.elements.length) {
    loadDocument(restored, "Welcome back — restored your autosaved design from this browser.");
  } else {
    loadDocument(window.SKETCHLANE_TEMPLATES.starter(), "Starter design loaded. Pick a tool, drag on the canvas, export when ready.");
  }
  syncHistoryButtons();
})();
