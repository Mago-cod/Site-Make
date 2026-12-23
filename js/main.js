(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const C = (typeof CONFIG !== "undefined" && CONFIG) || {};
  const onlyDigits = (v) => String(v || "").replace(/\D/g, "");
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const formatPrice = (p) => (typeof p === "number" && p > 0)
    ? p.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "Sob consulta";

  /* ---------- Tema ---------- */
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = savedTheme || (prefersDark ? "dark" : "light");
  $("#themeToggle").addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
  });

  /* ---------- Textos do config ---------- */
  const nome = C.nome || "Seu Nome";
  document.title = `${nome} | ${C.slogan || "Maquiagem profissional"}`;
  $$("[data-nome]").forEach((e) => (e.textContent = nome));
  $$("[data-slogan]").forEach((e) => (e.textContent = C.slogan || "Maquiagem profissional"));
  $$("[data-sobre]").forEach((e) => (e.textContent = C.sobre || ""));
  $$("[data-cidade]").forEach((e) => (e.textContent = C.cidade || ""));
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Marquee ---------- */
  const mq = $("#marquee");
  const words = (C.servicos || []).map((s) => s.nome);
  [...words, ...words, ...words, ...words].forEach((w) => mq.appendChild(el("span", null, w)));

  /* ---------- Serviços ---------- */
  const grid = $("#servicesGrid");
  const select = $("#fServico");
  (C.servicos || []).forEach((s, i) => {
    const card = el("article", "card reveal");
    card.style.setProperty("--d", `${i * 0.08}s`);
    card.appendChild(el("span", "card__num", String(i + 1).padStart(2, "0")));
    card.appendChild(el("h3", null, s.nome));
    card.appendChild(el("p", null, s.descricao + (s.duracao ? ` • ${s.duracao}` : "")));
    const foot = el("div", "card__foot");
    foot.appendChild(el("span", "card__price", formatPrice(s.preco)));
    const link = el("a", "card__link", "Agendar →");
    link.href = "#agendar";
    link.addEventListener("click", () => { select.value = s.id; select.classList.add("filled"); });
    foot.appendChild(link);
    card.appendChild(foot);
    grid.appendChild(card);

    const opt = el("option", null, `${s.nome} — ${formatPrice(s.preco)}`);
    opt.value = s.id;
    select.appendChild(opt);
  });

  // Efeito 3D + brilho seguindo o mouse
  if (!reduceMotion && window.matchMedia("(hover:hover)").matches) {
    $$(".card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", `${x * 100}%`);
        card.style.setProperty("--my", `${y * 100}%`);
        card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 8}deg) translateY(-6px)`;
      });
      card.addEventListener("mouseleave", () => (card.style.transform = ""));
    });
  }

  /* ---------- Portfólio + filtros ---------- */
  const gallery = $("#gallery");
  const filtersBox = $("#filters");
  const nomeFiltro = Object.fromEntries((C.filtros || []).map((f) => [f.id, f.nome]));
  (C.portfolio || []).forEach((p, i) => {
    const fig = el("figure", "gallery__item reveal");
    fig.dataset.cat = p.categoria;
    fig.dataset.index = i;
    fig.tabIndex = 0;
    fig.style.setProperty("--d", `${(i % 3) * 0.1}s`);
    const img = el("img");
    img.src = p.img; img.alt = p.titulo; img.loading = "lazy";
    const cap = el("figcaption");
    cap.appendChild(el("small", null, nomeFiltro[p.categoria] || ""));
    cap.appendChild(el("strong", null, p.titulo));
    fig.append(img, cap);
    gallery.appendChild(fig);
  });

  (C.filtros || []).forEach((f, i) => {
    const b = el("button", "filter" + (i === 0 ? " active" : ""), f.nome);
    b.type = "button"; b.dataset.filter = f.id;
    b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", i === 0);
    filtersBox.appendChild(b);
  });
  filtersBox.addEventListener("click", (e) => {
    const b = e.target.closest(".filter"); if (!b) return;
    $$(".filter").forEach((x) => { x.classList.toggle("active", x === b); x.setAttribute("aria-selected", x === b); });
    const f = b.dataset.filter;
    $$(".gallery__item").forEach((it) => {
      const show = f === "todos" || it.dataset.cat === f;
      it.classList.add("fade");
      setTimeout(() => {
        it.classList.toggle("hidden", !show);
        if (show) requestAnimationFrame(() => it.classList.remove("fade"));
      }, 300);
    });
  });

  /* ---------- Lightbox ---------- */
  const lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap");
  let current = 0, lastFocus = null;
  const visibleItems = () => $$(".gallery__item:not(.hidden)");
  const openLb = (idx) => {
    const p = C.portfolio[idx]; if (!p) return;
    current = idx; lbImg.src = p.img; lbImg.alt = p.titulo; lbCap.textContent = p.titulo;
    lbImg.style.animation = "none"; void lbImg.offsetWidth; lbImg.style.animation = "";
    if (lb.hidden) { lastFocus = document.activeElement; lb.hidden = false; document.body.style.overflow = "hidden"; $("#lbClose").focus(); }
  };
  const closeLb = () => { lb.hidden = true; document.body.style.overflow = ""; lastFocus && lastFocus.focus(); };
  const step = (dir) => {
    const items = visibleItems().map((x) => +x.dataset.index);
    if (!items.length) return;
    const pos = items.indexOf(current);
    openLb(items[(pos + dir + items.length) % items.length]);
  };
  gallery.addEventListener("click", (e) => { const it = e.target.closest(".gallery__item"); if (it) openLb(+it.dataset.index); });
  gallery.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { const it = e.target.closest(".gallery__item"); if (it) { e.preventDefault(); openLb(+it.dataset.index); } } });
  $("#lbClose").addEventListener("click", closeLb);
  $("#lbPrev").addEventListener("click", () => step(-1));
  $("#lbNext").addEventListener("click", () => step(1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });
  let touchX = 0;
  lb.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - touchX; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });

  /* ---------- Depoimentos ---------- */
  const deps = (C.depoimentos || []).filter((d) => d && d.texto);
  if (deps.length) {
    $("#depoimentos").hidden = false;
    const track = $("#testimonials"), dots = $("#tDots");
    let t = 0;
    deps.forEach((d, i) => {
      const s = el("div", "testimonial");
      s.appendChild(el("blockquote", null, `“${d.texto}”`));
      s.appendChild(el("cite", null, d.nome || ""));
      track.appendChild(s);
      const dot = el("button"); dot.type = "button"; dot.setAttribute("aria-label", `Depoimento ${i + 1}`);
      dot.addEventListener("click", () => go(i));
      dots.appendChild(dot);
    });
    const go = (i) => { t = i; track.style.transform = `translateX(-${i * 100}%)`; $$("button", dots).forEach((d, j) => d.classList.toggle("active", j === i)); };
    go(0);
    if (deps.length > 1 && !reduceMotion) setInterval(() => go((t + 1) % deps.length), 6000);
  } else {
    $$(".nav__dep").forEach((a) => a.remove());
  }

  /* ---------- FAQ ---------- */
  const faqList = $("#faqList");
  (C.faq || []).forEach((f, i) => {
    const item = el("div", "faq__item reveal");
    item.style.setProperty("--d", `${i * 0.08}s`);
    const q = el("button", "faq__q"); q.type = "button"; q.setAttribute("aria-expanded", "false");
    q.appendChild(el("span", null, f.p)); q.appendChild(el("span", "faq__icon"));
    const a = el("div", "faq__a"); const inner = el("div"); inner.appendChild(el("p", null, f.r)); a.appendChild(inner);
    q.addEventListener("click", () => {
      const open = !item.classList.contains("open");
      $$(".faq__item").forEach((x) => { x.classList.remove("open"); $(".faq__q", x).setAttribute("aria-expanded", "false"); });
      if (open) { item.classList.add("open"); q.setAttribute("aria-expanded", "true"); }
    });
    item.append(q, a); faqList.appendChild(item);
  });

  /* ---------- Redes sociais ---------- */
  const social = $("#socialLinks");
  const wa = onlyDigits(C.whatsapp);
  const addSocial = (href, label, svg) => { const a = el("a"); a.href = href; a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", label); a.innerHTML = svg; social.appendChild(a); };
  if (C.instagram) addSocial(`https://instagram.com/${encodeURIComponent(C.instagram.replace("@", ""))}`, "Instagram",
    '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/></svg>');
  if (wa) addSocial(`https://wa.me/${wa}`, "WhatsApp",
    '<svg viewBox="0 0 24 24"><path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.6z"/></svg>');
  if (C.email) addSocial(`mailto:${C.email}`, "E-mail",
    '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>');
  if (wa) {
    const fl = $("#waFloat");
    fl.href = `https://wa.me/${wa}?text=${encodeURIComponent(`Olá, ${nome}! Vim pelo site e gostaria de mais informações.`)}`;
    fl.target = "_blank"; fl.rel = "noopener";
  }

  /* ---------- Formulário → WhatsApp ---------- */
  const form = $("#bookForm"), msg = $("#formMsg");
  const fData = $("#fData");
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  fData.min = today.toISOString().split("T")[0];
  select.addEventListener("change", () => select.classList.add("filled"));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    msg.className = "form__msg"; msg.textContent = "";
    $$(".field", form).forEach((f) => f.classList.remove("error"));
    const data = Object.fromEntries(new FormData(form));
    const errors = [];
    const mark = (id, txt) => { $(id).closest(".field").classList.add("error"); errors.push(txt); };
    if (!data.nome || data.nome.trim().length < 2) mark("#fNome", "informe seu nome");
    if (!data.servico) mark("#fServico", "escolha um serviço");
    if (!data.data) mark("#fData", "escolha a data");
    else if (data.data < fData.min) mark("#fData", "a data não pode estar no passado");
    if (!data.hora) mark("#fHora", "escolha o horário");
    const pessoas = parseInt(data.pessoas, 10);
    if (!(pessoas >= 1 && pessoas <= 20)) mark("#fPessoas", "quantidade entre 1 e 20");
    if (errors.length) { msg.textContent = "Por favor, " + errors.join(", ") + "."; return; }
    if (!wa) { msg.textContent = "O WhatsApp ainda não foi configurado no site (js/config.js)."; return; }

    const serv = (C.servicos || []).find((s) => s.id === data.servico);
    const [y, m, d] = data.data.split("-");
    const texto = [
      `Olá, ${nome}! Gostaria de agendar uma maquiagem ✨`,
      "",
      `*Nome:* ${data.nome.trim()}`,
      `*Serviço:* ${serv ? serv.nome : data.servico}`,
      `*Data:* ${d}/${m}/${y}`,
      `*Horário:* ${data.hora}`,
      `*Pessoas:* ${pessoas}`,
      data.obs && data.obs.trim() ? `*Observações:* ${data.obs.trim()}` : null,
    ].filter((l) => l !== null).join("\n");
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
    msg.className = "form__msg ok";
    msg.textContent = "Mensagem aberta no WhatsApp. É só enviar!";
  });

  /* ---------- Menu mobile ---------- */
  const burger = $("#burger"), nav = $("#nav");
  const toggleMenu = (open) => {
    nav.classList.toggle("open", open); burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
  };
  burger.addEventListener("click", () => toggleMenu(!nav.classList.contains("open")));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => toggleMenu(false)));

  /* ---------- Scroll: header, progresso, topo, parallax ---------- */
  const header = $("#header"), progress = $("#progress"), toTop = $("#toTop");
  const parallax = $$("[data-parallax]");
  let lastY = 0, ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    header.classList.toggle("scrolled", y > 40);
    header.classList.toggle("hide", y > lastY && y > 400 && !nav.classList.contains("open"));
    toTop.classList.toggle("show", y > 700);
    if (!reduceMotion) parallax.forEach((p) => (p.style.transform = `translateY(${y * p.dataset.parallax}px)`));
    lastY = y; ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  // Link ativo no menu
  const navLinks = $$('.nav a[href^="#"]:not(.btn)');
  const spy = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle("current", a.getAttribute("href") === "#" + en.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => spy.observe(s));

  /* ---------- Reveal ao rolar ---------- */
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  $$(".reveal").forEach((r) => io.observe(r));

  /* ---------- Cursor + botões magnéticos ---------- */
  if (!reduceMotion && window.matchMedia("(hover:hover)").matches) {
    const cursor = $("#cursor");
    let cx = 0, cy = 0, tx = 0, ty = 0;
    addEventListener("mousemove", (e) => { tx = e.clientX; ty = e.clientY; cursor.style.opacity = 1; });
    document.addEventListener("mouseleave", () => (cursor.style.opacity = 0));
    (function loop() { cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18; cursor.style.transform = `translate(${cx - 18}px, ${cy - 18}px)`; requestAnimationFrame(loop); })();
    cursor.style.transform = "translate(-100px,-100px)";
    document.addEventListener("mouseover", (e) => cursor.classList.toggle("active", !!e.target.closest("a,button,.gallery__item,select,input,textarea")));

    $$(".magnetic").forEach((b) => {
      b.addEventListener("mousemove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      b.addEventListener("mouseleave", () => (b.style.transform = ""));
    });
  }

  /* ---------- Brilhos no hero (canvas) ---------- */
  const canvas = $("#sparkles");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let w, h, parts = [], running = true;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.offsetWidth; h = canvas.offsetHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(60, Math.floor(w / 22));
      parts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2 + 0.6, s: Math.random() * 0.4 + 0.1, a: Math.random() * Math.PI * 2 }));
    };
    const draw = () => {
      if (!running) return;
      ctx.clearRect(0, 0, w, h);
      const color = root.dataset.theme === "dark" ? "217,183,121" : "200,161,101";
      parts.forEach((p) => {
        p.y -= p.s; p.a += 0.03;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        const o = (Math.sin(p.a) + 1) / 2 * 0.8 + 0.1;
        ctx.fillStyle = `rgba(${color},${o})`;
        ctx.beginPath();
        // estrela de 4 pontas
        const r = p.r * 2.2;
        ctx.moveTo(p.x, p.y - r); ctx.quadraticCurveTo(p.x, p.y, p.x + r, p.y);
        ctx.quadraticCurveTo(p.x, p.y, p.x, p.y + r); ctx.quadraticCurveTo(p.x, p.y, p.x - r, p.y);
        ctx.quadraticCurveTo(p.x, p.y, p.x, p.y - r); ctx.fill();
      });
      requestAnimationFrame(draw);
    };
    resize(); draw();
    addEventListener("resize", resize);
    new IntersectionObserver(([en]) => { const was = running; running = en.isIntersecting; if (running && !was) draw(); }).observe(canvas);
  }

  /* ---------- Preloader ---------- */
  document.body.classList.add("loading");
  const finish = () => {
    $("#preloader").classList.add("done");
    document.body.classList.remove("loading");
    document.body.classList.add("ready");
    $$(".hero .reveal").forEach((r, i) => setTimeout(() => r.classList.add("in"), 500 + i * 150));
  };
  if (document.readyState === "complete") setTimeout(finish, reduceMotion ? 0 : 900);
  else addEventListener("load", () => setTimeout(finish, reduceMotion ? 0 : 900));
  setTimeout(finish, 4000); // fallback
})();
