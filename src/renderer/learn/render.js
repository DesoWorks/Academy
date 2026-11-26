(function () {
  "use strict";

  var learn = globalThis.AcademyLearn;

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
    var label = el("label");
    text(label, part.label || part.id);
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
      wrap.appendChild(label);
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
      input.spellcheck = part.type === "text" ? false : false;
    }
    input.addEventListener("input", function () { onChange(input.value); });
    wrap.appendChild(label);
    wrap.appendChild(input);
    return wrap;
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
    var checkButton = el("button");
    checkButton.type = "button";
    text(checkButton, "Antworten prüfen");
    var resetButton = el("button");
    resetButton.type = "button";
    text(resetButton, "Antworten zurücksetzen");
    var hintButton = el("button");
    hintButton.type = "button";
    text(hintButton, "Hinweis");
    actions.appendChild(checkButton);
    actions.appendChild(resetButton);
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
      var verdict = el("p");
      text(verdict, line.symbol + " " + line.title);
      result.appendChild(verdict);
      (task.partVerdicts || []).forEach(function (part) {
        var row = el("p", "dw-part");
        text(row, (part.symbol || "") + " " + (part.label || part.id) + ": " + (part.title || part.verdict));
        result.appendChild(row);
      });
      if (spec.explanation) {
        var note = el("p");
        text(note, spec.explanation);
        result.appendChild(note);
      }
    }

    function bindPart(part, node) {
      var box = control(part, function (value) {
        if (spec.type === "composite") task = learn.setPart(task, part.id, value);
        else task = learn.setValue(task, value);
        show();
        persist();
      });
      node.appendChild(box);
    }

    if (spec.type === "composite") (spec.parts || []).forEach(function (part) { bindPart(part, fields); });
    else bindPart(spec, fields);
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
      host.querySelectorAll("input, textarea, select").forEach(function (node) {
        if (node.type === "checkbox" || node.type === "radio") node.checked = false;
        else node.value = "";
      });
      show();
      persist();
    });
    hintButton.addEventListener("click", function () { hint.hidden = !hint.hidden; });
    return { get task() { return task; } };
  }

  globalThis.AcademyLearnRender = { mount: mount };
})();
