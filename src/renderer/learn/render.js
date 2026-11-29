(function () {
  "use strict";

  var learn = globalThis.AcademyLearn;
  var reihenfolge = globalThis.AcademyLearnOrder;

  function text(node, value) {
    node.textContent = value == null ? "" : String(value);
  }

  function el(tag, className) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  function paintStatus(host, task) {
    var line = learn.statusLine(task);
    host.dataset.state = line.state;
    var status = host.querySelector(".dw-question__status");
    text(status.querySelector(".dw-question__symbol"), line.symbol);
    text(status.querySelector(".dw-question__title"), line.title);
    text(status.querySelector(".dw-question__detail"), line.detail);
    var hint = host.querySelector(".dw-format");
    if (hint) {
      text(hint, line.hint);
      hint.hidden = !line.hint;
    }
    var result = host.querySelector(".dw-result");
    if (result) result.hidden = !line.reveal;
    return line;
  }

  function control(part, onChange) {
    var wrap = el("div", "dw-field");
    var caption = fieldName(part);
    var label = caption ? el("label") : null;
    if (label) text(label, caption);
    var input;
    if (part.type === "single" || part.type === "bool" || part.type === "multi") {
      input = el("div", "dw-options");
      (part.options || []).forEach(function (option) {
        var row = el("label", "dw-option");
        var box = document.createElement("input");
        box.type = part.type === "multi" ? "checkbox" : "radio";
        box.name = part.id;
        box.value = option.id;
        box.addEventListener("change", function () { onChange(read(part, input)); });
        row.appendChild(box);
        row.appendChild(document.createTextNode(option.label));
        input.appendChild(row);
      });
      if (label) wrap.appendChild(label);
      wrap.appendChild(input);
      return wrap;
    }
    if (part.type === "match") {
      input = el("div", "dw-options");
      (part.rows || []).forEach(function (rowDef) {
        var row = el("label", "dw-option");
        text(row, rowDef.label);
        var select = document.createElement("select");
        select.dataset.row = rowDef.id;
        var empty = document.createElement("option");
        empty.value = "";
        empty.textContent = "Bitte zuordnen";
        select.appendChild(empty);
        (part.choices || []).forEach(function (choice) {
          var option = document.createElement("option");
          option.value = choice.id;
          option.textContent = choice.label;
          select.appendChild(option);
        });
        select.addEventListener("change", function () { onChange(read(part, input)); });
        row.appendChild(select);
        input.appendChild(row);
      });
      wrap.appendChild(input);
      return wrap;
    }
    input = document.createElement(part.type === "text" && part.multiline ? "textarea" : "input");
    if (input.tagName === "INPUT") {
      input.type = "text";
      if (part.type === "number") input.inputMode = "decimal";
      if (part.type === "ip") input.autocomplete = "off";
      input.spellcheck = false;
    }
    input.setAttribute("aria-label", caption || "Antwort");
    input.addEventListener("input", function () { onChange(input.value); });
    if (label) wrap.appendChild(label);
    wrap.appendChild(input);
    return wrap;
  }

  function fieldName(part) {
    var name = part && part.label;
    if (name && name !== part.id && name !== part.type) return name;
    if (part && part.type === "number") return "Zahl";
    if (part && part.type === "ip") return "IP-Adresse";
    if (part && part.type === "text") return "Antwort";
    if (part && (part.type === "single" || part.type === "bool" || part.type === "multi")) return "Auswahl";
    if (part && part.type === "match") return "Zuordnung";
    return "Antwort";
  }

  function read(part, node) {
    if (part.type === "multi") {
      return Array.prototype.map.call(node.querySelectorAll("input:checked"), function (box) { return box.value; });
    }
    if (part.type === "single" || part.type === "bool") {
      var picked = node.querySelector("input:checked");
      return picked ? picked.value : "";
    }
    if (part.type === "match") {
      var value = {};
      Array.prototype.forEach.call(node.querySelectorAll("select"), function (select) {
        value[select.dataset.row] = select.value;
      });
      return value;
    }
    return node.value;
  }

  function mischt(spec) {
    return !spec.orderFixed && (spec.type === "single" || spec.type === "multi") && !!reihenfolge;
  }

  /* Sichtbare Optionen einer Runde. forceNew nur für den ausdrücklichen Rundenstart.
     Zurücksetzen der Eingabe ruft das nicht auf. Bestehende Aufgaben ohne Ordnung behalten die Datenreihenfolge. */
  function sichtbareOptionen(spec, store, forceNew) {
    if (!mischt(spec) || !store) return spec.options || [];
    store.orders = store.orders || {};
    var ids = (spec.options || []).map(function (option) { return option.id; });
    var stored = store.orders[spec.id];
    var existing = store.tasks && store.tasks[spec.id];
    var meta = reihenfolge.reihenfolge(ids, stored, {
      preserveCanonical: !!(existing && !stored),
      forceNew: !!forceNew,
      random: spec.random
    });
    if (meta.created || forceNew) {
      store.orders[spec.id] = { round: meta.round, order: meta.order.slice() };
      if (typeof store.save === "function") store.save(store);
    }
    return reihenfolge.wendeAn(spec.options, store.orders[spec.id].order);
  }

  function mount(host, spec, store) {
    var task = learn.createTask(spec.type, spec.id);
    if (spec.type === "composite") {
      task.parts = (spec.parts || []).map(function (part) {
        return { id: part.id, type: part.type, value: learn.createTask(part.type).value };
      });
    }
    if (store && store.tasks && store.tasks[spec.id]) {
      task = Object.assign(task, store.tasks[spec.id]);
    }
    host.className = "dw-question";
    host.replaceChildren();
    var status = el("p", "dw-question__status");
    status.setAttribute("role", "status");
    status.appendChild(el("span", "dw-question__symbol"));
    status.appendChild(el("span", "dw-question__title"));
    status.appendChild(el("span", "dw-question__detail"));
    host.appendChild(status);
    var prompt = el("p", "dw-question__prompt");
    text(prompt, spec.prompt || "");
    host.appendChild(prompt);
    var fields = el("div", "dw-fields");
    host.appendChild(fields);
    var format = el("p", "dw-format");
    format.hidden = true;
    host.appendChild(format);
    var result = el("div", "dw-result");
    result.hidden = true;
    host.appendChild(result);
    var actions = el("div", "dw-actions");
    var checkButton = el("button", "dw-pruefen");
    checkButton.type = "button";
    text(checkButton, "Antworten prüfen");
    var resetButton = el("button");
    resetButton.type = "button";
    text(resetButton, "Antworten zurücksetzen");
    resetButton.title = "Löscht nur die aktuelle Eingabe. Die Antwortreihenfolge bleibt. Das ist keine neue Aufgabenrunde.";
    var roundButton = el("button");
    roundButton.type = "button";
    text(roundButton, "Neue Aufgabenrunde");
    roundButton.title = "Mischt die Antworten neu. Bisherige Versuche bleiben gespeichert.";
    var hintButton = el("button");
    hintButton.type = "button";
    text(hintButton, "Hinweis");
    actions.appendChild(checkButton);
    actions.appendChild(resetButton);
    if (mischt(spec)) actions.appendChild(roundButton);
    if (spec.hint) actions.appendChild(hintButton);
    host.appendChild(actions);
    var hint = el("p", "dw-hint");
    hint.hidden = true;
    text(hint, spec.hint || "");
    host.appendChild(hint);

    function persist() {
      if (!store || typeof store.save !== "function") return;
      store.tasks = store.tasks || {};
      store.tasks[spec.id] = task;
      store.save(store);
    }

    function show() {
      var line = paintStatus(host, task);
      result.replaceChildren();
      if (!line.reveal) return;
      (task.partVerdicts || []).forEach(function (part) {
        var row = el("p", "dw-part");
        var name = part.label && part.label !== part.id ? part.label : "Teil";
        text(row, (part.symbol || "") + " " + name + ": " + (part.title || "bewertet"));
        result.appendChild(row);
      });
      if (spec.explanation) {
        var note = el("p");
        text(note, spec.explanation);
        result.appendChild(note);
      }
      result.hidden = result.childNodes.length === 0;
    }

    function storedValue(part) {
      if (spec.type === "composite") {
        var found = (task.parts || []).find(function (item) { return item.id === part.id; });
        return found ? found.value : null;
      }
      return task.value;
    }

    function restore(part, node) {
      var value = storedValue(part);
      if (part.type === "multi") {
        var picked = Array.isArray(value) ? value : [];
        Array.prototype.forEach.call(node.querySelectorAll("input"), function (box) {
          box.checked = picked.indexOf(box.value) !== -1;
        });
        return;
      }
      if (part.type === "single" || part.type === "bool") {
        Array.prototype.forEach.call(node.querySelectorAll("input"), function (box) {
          box.checked = box.value === value;
        });
        return;
      }
      if (part.type === "match" && value && typeof value === "object") {
        Array.prototype.forEach.call(node.querySelectorAll("select"), function (select) {
          select.value = value[select.dataset.row] || "";
        });
        return;
      }
      var field = node.querySelector("input, textarea");
      if (field && value != null && typeof value !== "object") field.value = String(value);
    }

    function bindPart(part, node) {
      var box = control(part, function (value) {
        if (spec.type === "composite") task = learn.setPart(task, part.id, value);
        else task = learn.setValue(task, value);
        show();
        persist();
      });
      node.appendChild(box);
      restore(part, box);
    }

    function zeichneFelder(forceNew) {
      fields.replaceChildren();
      if (spec.type === "composite") {
        (spec.parts || []).forEach(function (part) { bindPart(part, fields); });
        return;
      }
      var teil = Object.assign({}, spec, { options: sichtbareOptionen(spec, store, forceNew) });
      bindPart(teil, fields);
    }

    zeichneFelder(false);
    show();

    checkButton.addEventListener("click", function () {
      var outcome = learn.check(task, spec.rule);
      task = outcome.task;
      if (!outcome.accepted) {
        format.hidden = false;
        text(format, "Bitte beantworte zuerst die Aufgabe. Es wird noch nichts bewertet.");
        var focus = host.querySelector("input, textarea, select");
        if (focus) focus.focus();
      }
      show();
      persist();
    });
    resetButton.addEventListener("click", function () {
      task = learn.reset(task);
      if (spec.type === "composite") {
        task.parts = (spec.parts || []).map(function (part) {
          return { id: part.id, type: part.type, value: learn.createTask(part.type).value };
        });
      }
      zeichneFelder(false);
      show();
      persist();
    });
    roundButton.addEventListener("click", function () {
      task = learn.reset(task);
      zeichneFelder(true);
      show();
      persist();
    });
    hintButton.addEventListener("click", function () { hint.hidden = !hint.hidden; });
    return { get task() { return task; } };
  }

  globalThis.AcademyLearnRender = { mount: mount };
})();
