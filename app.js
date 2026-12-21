/* ==========================================================================
   DocArch — Interactive Architecture & Workflow Logic
   ========================================================================== */

(function () {
  "use strict";

  // 1. Mobile Navigation Toggle
  const mobileBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");

  if (mobileBtn && navLinks) {
    mobileBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      mobileBtn.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        mobileBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 2. Active Section Highlight in Navbar
  const sections = document.querySelectorAll("section[id]");
  const navItems = document.querySelectorAll(".nav-links a");

  if ("IntersectionObserver" in window && sections.length && navItems.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("id");
            navItems.forEach((a) => {
              a.classList.toggle("active", a.getAttribute("href") === `#${id}`);
            });
          }
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((s) => observer.observe(s));
  }

  // 3. Interactive Architecture Diagram
  const nodeData = {
    all: {
      title: "Complete Ecosystem Overview",
      badge: "4 Core Services",
      desc: "TraySorter sends PDFs to Paperless-NGX and turns selected emails into Markdown. DocIndex builds a searchable SQLite library and can optionally use TrayAgent for model routing.",
      meta: [
        ["Primary Language", "Swift 6.0 (Strict Concurrency)"],
        ["Failure Model", "Separate workflows with shared dependencies"],
        ["Privacy Posture", "Local by default; optional upstream"],
        ["Core Data Store", "SQLite WAL (docindex + wiki) + OKF MD"],
      ],
      edges: [],
      related: [],
    },
    llm: {
      title: "Model Backends", badge: "On-device · Local · Optional upstream",
      desc: "TrayAgent routes inference to Apple FoundationModels, local Ollama, or an optional OpenAI-compatible upstream. Only the local paths run within the homelab.",
      meta: [["On-device", "Apple FoundationModels"], ["LAN backend", "Ollama"]],
      edges: ["trayagent llm"], related: ["trayagent"],
    },
    inputs: {
      title: "Document Inputs", badge: "Folders · IMAP",
      desc: "TraySorter watches incoming files and email. DocIndex scans configured folders to build an independent searchable inventory.",
      meta: [["Routing", "TraySorter"], ["Indexing", "DocIndex CLI"]],
      edges: ["inputs traysorter", "inputs docindex"], related: ["traysorter", "docindex"],
    },
    wiki: {
      title: "Markdown Wiki", badge: "Plain Markdown · Structured metadata",
      desc: "TraySorter turns selected content into Markdown entries. Its separate SQLite store supports search and editable metadata.",
      meta: [["Document format", "Markdown"], ["Metadata store", "SQLite"]],
      edges: ["traysorter wiki"], related: ["traysorter"],
    },
    trayagent: {
      title: "TrayAgent",
      badge: "Optional DocIndex backend",
      desc: "DocIndex normally classifies documents on-device. It can optionally send classification requests through TrayAgent rather than using its default backend.",
      meta: [["Role", "Optional model routing"], ["Used by", "DocIndex CLI"]],
      edges: ["trayagent llm", "docindex trayagent"],
      related: ["llm", "docindex"],
    },
    traysorter: {
      title: "TraySorter",
      badge: "Menu bar + local web",
      desc: "Event-driven macOS menu bar hub watching Inbox folders and IMAP accounts. Runs modular plugins (PDFPlugin, EMLPlugin, FallbackSorter), deduplicates originals via SHA-256, routes PDFs to Paperless-NGX in passthrough mode, generates OKF v0.1 Markdown wikis, serves /bibliothek (read-only docindex.sqlite) and a paginated, editable /Documents view backed by wiki.sqlite with automatic <file-extension> auto-tags.",
      meta: [
        ["Plugins", "PDFPlugin, EMLPlugin, Fallback"],
        ["Web Dashboards", "/bibliothek + /Documents (paginated)"],
        ["Wiki Persistence", "wiki.sqlite (WAL + normalized tags)"],
        ["Paperless Integration", "Flat PDF passthrough (no OCR)"],
      ],
      edges: ["inputs traysorter", "traysorter paperless", "traysorter wiki", "traysorter sqlite", "traysorter docindex"],
      related: ["inputs", "paperless", "wiki", "sqlite", "docindex"],
    },
    docindex: {
      title: "DocIndex CLI",
      badge: "docindex · Swift CLI",
      desc: "Standalone Swift 6 worker that performs deterministic discovery across example-inbox/, extracts content via Apple-native frameworks (PDFKit, Vision OCR, ImageIO, NSAttributedString), hashes files with CryptoKit SHA-256, and classifies them with on-device FoundationModels (@Generable).",
      meta: [
        ["Commands", "status, scan, inspect, index"],
        ["Default AI Backend", "Apple FoundationModels"],
        ["Fallback Backend", "TrayAgent (--backend trayagent)"],
        ["Output Store", "docindex.sqlite (WAL + FTS5)"],
      ],
      edges: ["docindex sqlite", "docindex trayagent", "traysorter docindex", "inputs docindex"],
      related: ["sqlite", "trayagent", "traysorter", "inputs"],
    },
    sqlite: {
      title: "SQLite WAL Layer (docindex + wiki)",
      badge: "WAL + FTS5 · Normalized Tags",
      desc: "Dual SQLite WAL persistence on the same host: docindex.sqlite decouples DocIndex and TraySorter with FTS5 full-text search, while wiki.sqlite (WikiSQLiteStore) powers TraySorter's Documents Wiki with schema migrations, normalized generic_entry_tags, server-side LIMIT/OFFSET pagination, inline metadata updates, and transactional migration from legacy JSON.",
      meta: [
        ["Databases", "docindex.sqlite & wiki.sqlite"],
        ["Journal Mode", "WAL (Write-Ahead Logging)"],
        ["Query Features", "FTS5, normalized tags, pagination"],
        ["Migration Safety", "Transactional + .migrated backup"],
      ],
      edges: ["docindex sqlite", "traysorter sqlite"],
      related: ["docindex", "traysorter"],
    },
    paperless: {
      title: "Paperless-NGX",
      badge: "Consume Share · DMS",
      desc: "Dedicated downstream Document Management System responsible for permanent archival, authoritative OCR, correspondent matching, and retention. TraySorter delivers flat PDFs without duplicate local OCR or sidecar metadata files.",
      meta: [
        ["Delivery Method", "Flat Consume Directory"],
        ["OCR Ownership", "Paperless-NGX (avoids double OCR)"],
        ["Sidecar Files", "Suppressed in passthrough mode"],
        ["Discovery Link", "DocIndex flags 'Send to Paperless'"],
      ],
      edges: ["traysorter paperless"],
      related: ["traysorter"],
    },
  };

  const svg = document.getElementById("archSvg");
  const filterButtons = document.querySelectorAll(".arch-filter");
  const nodes = document.querySelectorAll(".arch-node");
  const edges = document.querySelectorAll(".arch-edge");
  const detailTitle = document.getElementById("detailTitle");
  const detailBadge = document.getElementById("detailBadge");
  const detailDesc = document.getElementById("detailDesc");
  const detailMeta = document.getElementById("detailMeta");

  function renderDetail(key) {
    const info = nodeData[key] || nodeData.all;
    if (detailTitle) detailTitle.textContent = info.title;
    if (detailBadge) detailBadge.textContent = info.badge;
    if (detailDesc) detailDesc.textContent = info.desc;
    if (detailMeta) {
      detailMeta.innerHTML = info.meta
        .map(
          ([k, v]) =>
            `<div class="meta-row"><span class="meta-key">${k}</span><span class="meta-val">${v}</span></div>`
        )
        .join("");
    }
  }

  function focusNode(key) {
    const targetKey = nodeData[key] ? key : "all";

    filterButtons.forEach((btn) => {
      const selected = btn.dataset.node === targetKey;
      btn.classList.toggle("active", selected);
      btn.setAttribute("aria-pressed", String(selected));
    });

    if (svg) {
      if (targetKey === "all") {
        svg.classList.remove("has-focus");
        nodes.forEach((n) => n.classList.remove("is-focused"));
        edges.forEach((e) => e.classList.remove("is-focused"));
      } else {
        const info = nodeData[targetKey];
        const activeNodes = new Set([targetKey, ...(info.related || [])]);
        const activeEdges = new Set(info.edges || []);

        svg.classList.add("has-focus");
        nodes.forEach((n) => {
          n.classList.toggle("is-focused", activeNodes.has(n.dataset.node));
        });
        edges.forEach((e) => {
          e.classList.toggle("is-focused", activeEdges.has(e.dataset.edge));
        });
      }
    }

    renderDetail(targetKey);
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => focusNode(btn.dataset.node));
  });

  nodes.forEach((node) => {
    node.addEventListener("click", () => {
      const id = node.dataset.node;
      if (nodeData[id]) {
        focusNode(id);
      }
    });
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const id = node.dataset.node;
        if (nodeData[id]) {
          e.preventDefault();
          focusNode(id);
        }
      }
    });
  });

  // 4. Workflow Tabs
  const tabs = document.querySelectorAll(".workflow-tab");
  const panels = document.querySelectorAll(".workflow-panel");

  function selectWorkflow(tab, focus = false) {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.classList.toggle("active", selected);
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
    });
    panels.forEach((p) => {
      const selected = p.id === tab.dataset.tab;
      p.classList.toggle("active", selected);
      p.hidden = !selected;
    });
    if (focus) tab.focus();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectWorkflow(tab));
    tab.addEventListener("keydown", (event) => {
      const end = tabs.length - 1;
      const next = {
        ArrowRight: (i + 1) % tabs.length,
        ArrowLeft: (i + end) % tabs.length,
        Home: 0,
        End: end,
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      selectWorkflow(tabs[next], true);
    });
  });

  // Each demo owns its state. These examples do not read or send files.
  document.querySelectorAll("[data-workflow-demo]").forEach((panel) => {
    const controls = panel.querySelector("[data-demo-controls]");
    const next = panel.querySelector("[data-demo-next]");
    const reset = panel.querySelector("[data-demo-reset]");
    const status = panel.querySelector("[data-demo-status]");
    const journey = panel.querySelector("[data-demo-journey]");
    const cards = Array.from(panel.querySelectorAll("[data-demo-steps] .step-card"));
    const stations = Array.from(panel.querySelectorAll(".flow-journey-stations span"));
    if (!controls || !next || !reset || !status || !journey ||
        !cards.length || cards.length !== stations.length) return;

    let step = -1;
    const last = cards.length - 1;
    const render = () => {
      cards.forEach((card, index) => {
        if (index === step) card.setAttribute("aria-current", "step");
        else card.removeAttribute("aria-current");
      });
      const progress = last > 0 ? Math.max(0, step) / last * 100 : 0;
      journey.style.setProperty("--flow-progress", progress + "%");
      journey.hidden = step < 0;
      stations.forEach((station, index) => {
        station.classList.toggle("is-passed", step >= index);
        station.classList.toggle("is-active", step === index);
      });
      next.textContent = step < 0 ? "Start walkthrough" :
        step === last ? "Replay walkthrough" : "Next step";
      reset.disabled = step < 0;
      const heading = cards[step]?.querySelector("h4")?.textContent;
      status.textContent = step < 0 ? "Ready. Start the walkthrough." :
        "Step " + (step + 1) + " of " + cards.length + ": " + heading + "." +
        (step === last ? " " + panel.dataset.complete : "");
    };
    next.addEventListener("click", () => { step = (step + 1) % cards.length; render(); });
    reset.addEventListener("click", () => { step = -1; render(); next.focus(); });
    controls.hidden = false;
    render();
  });
})();
