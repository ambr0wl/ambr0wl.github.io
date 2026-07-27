/* magt.css 0.4 — Terminal Engine */
(function (global) {
  "use strict";

  const sleep = seconds => new Promise(resolve => setTimeout(resolve, Math.max(0, seconds) * 1000));

  class MagtTerminalEngine {
    constructor(element, config) {
      if (!element) throw new Error("MagtTerminalEngine requires a target element.");
      this.element = element;
      this.config = config;
      this.stopped = false;
      this.itemIndex = 0;
      this.singleIndex = 0;
    }

    static async from(element, source) {
      let config = source;
      if (typeof source === "string") {
        const response = await fetch(source);
        if (!response.ok) throw new Error(`Cannot load terminal behaviour: ${response.status}`);
        config = await response.json();
      }
      return new MagtTerminalEngine(element, config);
    }

    seconds(name, fallback = 0) {
      const value = this.config.timeline && this.config.timeline[name];
      return Number.isFinite(value) ? value : fallback;
    }

    line(parent, className = "") {
      const line = document.createElement("span");
      line.className = `magt-terminal-engine__line ${className}`.trim();
      parent.appendChild(line);
      return line;
    }

    cursor() {
      const node = document.createElement("span");
      node.className = "magt-terminal-engine__cursor";
      node.setAttribute("aria-hidden", "true");
      return node;
    }

    async type(node, text, base, jitter = 0) {
      for (const character of text) {
        if (this.stopped) return;
        node.append(document.createTextNode(character));
        const delay = Math.max(0, base + ((Math.random() * 2 - 1) * jitter));
        await sleep(delay);
      }
    }

    async typePromptCommand(parent, command, idle = false) {
      const line = this.line(parent, `magt-terminal-engine__command${idle ? " magt-terminal-engine__command--idle" : ""}`);
      line.append(document.createTextNode(this.config.prompt || "> "));
      const cursor = this.cursor();
      line.append(cursor);
      await this.typeBeforeCursor(line, cursor, command, this.seconds("workflowChar", .06), this.seconds("workflowJitter", .015));
      cursor.remove();
      return line;
    }

    async typeBeforeCursor(node, cursor, text, base, jitter) {
      for (const character of text) {
        if (this.stopped) return;
        node.insertBefore(document.createTextNode(character), cursor);
        await sleep(Math.max(0, base + ((Math.random() * 2 - 1) * jitter)));
      }
    }

    async start() {
      this.element.textContent = "";
      this.element.classList.add("magt-terminal-engine");
      this.intro = document.createElement("span");
      this.intro.className = "magt-terminal-engine__intro";
      this.activity = document.createElement("span");
      this.activity.className = "magt-terminal-engine__activity";
      this.element.append(this.intro, this.activity);

      const boot = this.line(this.intro, "magt-terminal-engine__command");
      boot.append(document.createTextNode(this.config.prompt || "> "));
      const bootCursor = this.cursor();
      boot.append(bootCursor);
      await sleep(this.seconds("bootCursor", 2));
      await this.typeBeforeCursor(boot, bootCursor, "owl", this.seconds("commandChar", .08), this.seconds("commandJitter", .02));
      bootCursor.remove();

      const spinLine = this.line(this.intro);
      const spinner = document.createElement("span");
      spinner.className = "magt-terminal-engine__spinner";
      spinLine.append(spinner);
      const spinnerFrames = ["/", "-", "\\\\", "|"];
      const total = this.seconds("spinner", 1);
      const step = .12;
      const cycles = Math.max(1, Math.ceil(total / step));
      for (let i = 0; i < cycles; i++) {
        spinner.textContent = spinnerFrames[i % spinnerFrames.length];
        await sleep(step);
      }
      spinLine.remove();
      await sleep(this.seconds("afterSpinner", .25));

      for (const text of this.config.signature || []) {
        const row = this.line(this.intro, "magt-terminal-engine__signature");
        row.textContent = text;
        await sleep(this.seconds("signatureLine", .16));
      }
      this.line(this.intro, "magt-terminal-engine__blank");
      await sleep(this.seconds("afterOwl", .65));

      for (let i = 0; i < (this.config.manifest || []).length; i++) {
        const entry = this.config.manifest[i];
        const row = this.line(this.intro, "magt-terminal-engine__manifest");
        await this.type(row, entry.text, this.seconds("manifestChar", .045), this.seconds("manifestJitter", .015));
        await sleep(Number(entry.after) || 0);
        if ([1,3].includes(i)) this.line(this.intro, "magt-terminal-engine__blank");
      }
      this.line(this.intro, "magt-terminal-engine__blank");

      const thinking = this.line(this.activity, "magt-terminal-engine__command");
      thinking.append(document.createTextNode(this.config.prompt || "> "));
      thinking.append(this.cursor());
      await sleep(this.seconds("thinking", 1.5));
      this.activity.textContent = "";
      await this.runIdle();
    }

    async clearActivity() {
      this.activity.classList.add("is-clearing");
      await sleep(this.seconds("clear", .55));
      this.activity.textContent = "";
      this.activity.classList.remove("is-clearing");
      await sleep(this.seconds("betweenItems", .7));
    }

    async runIdle() {
      const items = this.config.items || [];
      while (!this.stopped && items.length) {
        const item = items[this.itemIndex % items.length];
        this.itemIndex += 1;
        if (item.type === "single") {
          const commands = item.commands || [];
          const command = commands[this.singleIndex % commands.length];
          this.singleIndex += 1;
          const line = await this.typePromptCommand(this.activity, command, true);
          await sleep(this.seconds("singleHold", 1.4));
          const promptLength = (this.config.prompt || "> ").length;
          while (line.textContent.length > promptLength && !this.stopped) {
            line.lastChild && line.removeChild(line.lastChild);
            await sleep(this.seconds("singleEraseChar", .035));
          }
          await this.clearActivity();
        } else {
          for (const command of item.commands || []) {
            await this.typePromptCommand(this.activity, command, true);
            await sleep(this.seconds("workflowLine", .75));
          }
          await sleep(this.seconds("workflowHold", 1.4));
          await this.clearActivity();
        }
      }
    }

    stop() { this.stopped = true; }
  }

  global.MagtTerminalEngine = MagtTerminalEngine;
})(window);
