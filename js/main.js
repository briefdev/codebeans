/* Code Beans — static prototype logic (vanilla JS + GSAP) */
(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const page = document.body.dataset.page;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Icons ---------- */
  const I = {
    arrow: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    plus: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" style="width:16px;height:16px"><path d="M12 5v14M5 12h14"/></svg>',
    check: '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
    bean: '<svg class="bean-dot" viewBox="0 0 24 24" aria-hidden="true"><g transform="rotate(-30 12 12)"><ellipse cx="12" cy="12" rx="7.5" ry="10" fill="currentColor"/><path d="M12 3.5c3 3.2-3 6.2 0 8.5s-3 5 0 8.5" fill="none" stroke="#1e1e42" stroke-width="1.4" stroke-linecap="round"/></g></svg>',
  };

  /* ---------- Formatting ---------- */
  const money = (n) => `${Number.isInteger(n) ? n : n.toFixed(2)} ر.س`;
  const sizeLabel = (s) => (Number(s) >= 1000 ? "1 كغ" : `${s} غ`);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- Signature trace (circuit line ending in a bean) ---------- */
  // Drawn right → left so it reads with the page (RTL).
  const beanG = (x, y) =>
    `<g transform="translate(${x} ${y}) rotate(-30)"><ellipse class="bean" rx="8" ry="11"/><path class="bean-cut" d="M0 -9c3 3-3 6 0 9s-3 6 0 9"/></g>`;
  const traceSVG = (variant = "a") => {
    const d =
      variant === "b"
        ? "M1200 50H880L840 10H420L380 50H40"
        : "M1200 10H760L720 50H40";
    const y = variant === "b" ? 50 : 50;
    return `<svg class="trace" viewBox="0 0 1200 60" aria-hidden="true" focusable="false"><path vector-effect="non-scaling-stroke" d="${d}"/>${beanG(26, y)}</svg>`;
  };
  $$("[data-trace]").forEach((el) => (el.innerHTML = traceSVG(el.dataset.trace)));

  /* ---------- Cart store (localStorage, guarded) ---------- */
  const KEY = "cb_cart_v1";
  const read = () => {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
  };
  let cart = read();
  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* storage blocked: cart lives in memory */ }
    renderCount();
  };
  const unitPrice = (p, size) => (p.type === "crop" ? p.sizes[size] : p.price);
  const lineImg = (p, size) => (p.type === "crop" ? p.images[size] || p.images[200] : p.image);

  const addToCart = (id, size = null, qty = 1) => {
    const p = CB.find(id);
    if (!p || p.status === "soon") return;
    const sz = p.type === "crop" ? String(size || Object.keys(p.sizes)[0]) : null;
    const key = `${id}|${sz || ""}`;
    const hit = cart.find((l) => l.key === key);
    hit ? (hit.qty += qty) : cart.push({ key, id, size: sz, qty });
    save();
    openDrawer(p.name + (sz ? ` · ${sizeLabel(sz)}` : ""));
    if (page === "cart") renderCartPage();
  };
  const setQty = (key, qty) => {
    cart = qty <= 0 ? cart.filter((l) => l.key !== key) : cart.map((l) => (l.key === key ? { ...l, qty } : l));
    save();
    renderDrawer();
    if (page === "cart") renderCartPage();
  };
  const totals = () =>
    cart.reduce(
      (t, l) => {
        const p = CB.find(l.id);
        if (!p) return t;
        t.count += l.qty;
        t.sub += unitPrice(p, l.size) * l.qty;
        if (p.oldPrice) t.saved += (p.oldPrice - p.price) * l.qty;
        return t;
      },
      { count: 0, sub: 0, saved: 0 }
    );

  const renderCount = () => {
    const n = totals().count;
    $$(".cart-count").forEach((el) => { el.textContent = n || ""; el.dataset.n = n; });
    $$("[data-cart-label]").forEach((el) => el.setAttribute("aria-label", `السلة، ${n} منتجات`));
  };

  const lineHTML = (l) => {
    const p = CB.find(l.id);
    if (!p) return "";
    const meta = [l.size ? sizeLabel(l.size) : p.unit || "", money(unitPrice(p, l.size))].filter(Boolean).join(" · ");
    return `<li class="line-item">
      <a class="line-item__img" href="product.html?id=${p.id}" style="--c:${p.color || "var(--crema)"}"><img src="${lineImg(p, l.size)}" alt="${esc(p.name)}" width="96" height="96" loading="lazy"></a>
      <div><a class="line-item__name" href="product.html?id=${p.id}">${esc(p.name)}</a><div class="line-item__meta num">${meta}</div>
        <button class="remove" data-remove="${l.key}">إزالة</button></div>
      <div class="line-item__end">
        <div class="qty qty--sm" role="group" aria-label="الكمية">
          <button type="button" data-qty="${l.key}" data-d="1" aria-label="زيادة">+</button>
          <span class="num" aria-live="polite">${l.qty}</span>
          <button type="button" data-qty="${l.key}" data-d="-1" aria-label="إنقاص">−</button>
        </div>
        <strong class="num">${money(unitPrice(p, l.size) * l.qty)}</strong>
      </div></li>`;
  };

  /* ---------- Drawer ---------- */
  const drawer = $("#drawer");
  const scrim = $("#scrim");
  let lastFocus = null;
  const renderDrawer = (added) => {
    if (!drawer) return;
    const t = totals();
    $(".drawer__body", drawer).innerHTML = cart.length
      ? `${added ? `<p class="drawer__added">${I.check} أُضيف ${esc(added)} إلى سلتك</p>` : ""}<ul>${cart.map(lineHTML).join("")}</ul>`
      : `<p class="empty">سلتك فارغة. <br><a class="link-arrow" href="collection.html">تصفّح المحاصيل ${I.arrow}</a></p>`;
    $(".drawer__foot", drawer).hidden = !cart.length;
    $("[data-drawer-sub]", drawer).textContent = money(t.sub);
  };
  const openDrawer = (added) => {
    if (!drawer) return;
    renderDrawer(added);
    lastFocus = document.activeElement;
    drawer.classList.add("is-open");
    scrim.classList.add("is-open");
    drawer.removeAttribute("inert");
    $(".drawer__close", drawer).focus();
  };
  const closeDrawer = () => {
    drawer.classList.remove("is-open");
    scrim.classList.remove("is-open");
    drawer.setAttribute("inert", "");
    lastFocus && lastFocus.focus();
  };
  if (drawer) {
    drawer.setAttribute("inert", "");
    $(".drawer__close", drawer).addEventListener("click", closeDrawer);
    scrim.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => e.key === "Escape" && drawer.classList.contains("is-open") && closeDrawer());
  }
  $$("[data-open-cart]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); openDrawer(); }));

  /* ---------- Toast ---------- */
  const toast = (msg) => {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.append(t); }
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("is-on"), 3200);
  };

  /* ---------- Global click delegation ---------- */
  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) {
      e.preventDefault();
      addToCart(add.dataset.add, add.dataset.size);
      if (!add.classList.contains("is-added")) {
        const html = add.innerHTML;
        add.classList.add("is-added");
        add.innerHTML = `${I.check} أُضيف`;
        setTimeout(() => { add.classList.remove("is-added"); add.innerHTML = html; }, 1600);
      }
      return;
    }
    const q = e.target.closest("[data-qty]");
    if (q) { const l = cart.find((x) => x.key === q.dataset.qty); l && setQty(l.key, l.qty + Number(q.dataset.d)); return; }
    const r = e.target.closest("[data-remove]");
    if (r) { setQty(r.dataset.remove, 0); return; }
    const n = e.target.closest("[data-notify]");
    if (n) { toast("نسخة تجريبية: سيُربط زر «أبلغني» بتنبيهات التوفر في زد."); return; }
    const c = e.target.closest("[data-checkout]");
    if (c) { toast("نسخة تجريبية: سيُربط إتمام الطلب بصفحة الدفع في زد."); }
  });

  /* ---------- Theme toggle ---------- */
  const syncThemeBtn = () => {
    const light = document.documentElement.getAttribute("data-theme") === "light";
    $$(".theme-toggle").forEach((b) => {
      b.setAttribute("aria-pressed", light);
      b.setAttribute("aria-label", light ? "الوضع الغامق" : "الوضع الفاتح");
    });
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = light ? "#f6f1e8" : "#1e1e42";
  };
  $$(".theme-toggle").forEach((b) => b.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("cb_theme", next); } catch { /* storage blocked */ }
    syncThemeBtn();
  }));
  syncThemeBtn();

  /* ---------- Hero video: pause control + reduced motion ---------- */
  const vhero = $(".vhero");
  if (vhero) {
    const v = $("video", vhero);
    const btn = $(".vhero__toggle", vhero);
    const setPaused = (p) => {
      p ? v.pause() : v.play().catch(() => {});
      vhero.classList.toggle("is-paused", p);
      btn.setAttribute("aria-label", p ? "تشغيل الفيديو" : "إيقاف الفيديو");
    };
    btn.addEventListener("click", () => setPaused(!v.paused));
    if (reduceMotion) setPaused(true);
  }

  /* ---------- Mobile menu ---------- */
  const mt = $(".menu-toggle");
  if (mt) mt.addEventListener("click", () => {
    const open = mt.getAttribute("aria-expanded") !== "true";
    mt.setAttribute("aria-expanded", open);
    $("#mobile-nav").classList.toggle("is-open", open);
  });

  /* ---------- Card templates ---------- */
  const stamp = (p) => {
    const t = CB.statusLabel[p.status];
    return t ? `<span class="stamp ${p.status === "soon" ? "stamp--soon" : ""}">${t}</span>` : "";
  };
  // Second image shown on hover. Swap for the back-of-bag / bag+box photos once shot.
  const hoverImg = (p) => p.hover || (p.images && p.images[1000]) || "";
  const cardHTML = (p, { eager = false } = {}) => {
    const lazy = eager ? 'fetchpriority="high"' : 'loading="lazy"';
    if (p.type === "crop") {
      const soon = p.status === "soon";
      const multi = Object.keys(p.sizes).length > 1;
      return `<article class="tcard" style="--c:${p.color}" data-id="${p.id}">
        ${stamp(p)}
        <div class="tcard__media${hoverImg(p) ? " has-alt" : ""}"><img src="${p.images[200]}" alt="كيس ${esc(p.name)}، 200 غرام" width="400" height="500" ${lazy}>${hoverImg(p) ? `<img class="tcard__alt" src="${hoverImg(p)}" alt="" width="400" height="500" loading="lazy">` : ""}</div>
        <div class="tcard__body">
          <h3 class="tcard__title"><a href="product.html?id=${p.id}">${p.name}</a><span class="tcard__en" lang="en">${p.nameEn}</span></h3>
          <p class="tcard__meta"><span>${p.origin.split("،")[0]}</span><span>${p.process}</span></p>
          <div class="tcard__foot">
            <p class="price num">${multi ? "<small>من </small>" : ""}${money(CB.minPrice(p))}</p>
            ${soon
              ? `<button class="add-btn" disabled>قريباً</button>`
              : `<button class="add-btn" data-add="${p.id}" data-size="200" aria-label="أضف ${esc(p.name)} 200 غرام للسلة">${I.plus} أضف</button>`}
          </div>
        </div></article>`;
    }
    if (p.type === "box") {
      return `<article class="tcard tcard--wide" style="--c:${p.color}">
        <div class="tcard__media"><img src="${p.image}" alt="${esc(p.name)}" width="800" height="500" ${lazy}></div>
        <div class="tcard__body">
          <p class="tcard__meta"><span>بوكس هدية</span><span>خصم 10٪</span></p>
          <h3 class="tcard__title"><a href="product.html?id=${p.id}">${p.name}</a></h3>
          <p class="tcard__meta">${p.line}</p>
          <div class="tcard__foot"><p class="price num">${money(p.price)}<s>${money(p.oldPrice)}</s></p>
          <button class="add-btn" data-add="${p.id}" aria-label="أضف ${esc(p.name)} للسلة">${I.plus} أضف</button></div>
        </div></article>`;
    }
    return `<article class="tcard tcard--cup">
      <div class="tcard__media"><img src="${p.image}" alt="${esc(p.name)}" width="600" height="400" ${lazy}></div>
      <div class="tcard__body">
        <h3 class="tcard__title" style="font-size:1.15rem"><a href="product.html?id=${p.id}">${p.name.replace("أكواب ورقية: ", "")}</a></h3>
        <p class="tcard__meta">أكواب ورقية · ${p.unit}</p>
        <div class="tcard__foot"><p class="price num">${money(p.price)}</p>
        <button class="add-btn" data-add="${p.id}" aria-label="أضف ${esc(p.name)} للسلة">${I.plus} أضف</button></div>
      </div></article>`;
  };
  const crops = CB.products.filter((p) => p.type === "crop");

  /* =========================================================
     HOME
     ========================================================= */
  const initHome = () => {
    // Hero track: available first, then coming soon
    const order = ["spacefruit", "coconut", "chelchele", "samba", "wadi", "peach"];
    const track = $("#hero-track");
    track.insertAdjacentHTML(
      "afterbegin",
      order.map((id, i) => cardHTML(CB.find(id), { eager: i < 2 })).join("")
    );
    // Start at the first crop (browsers may re-snap to the end card after insertion)
    requestAnimationFrame(() => { track.parentElement.scrollLeft = 0; });

    // Crop character picker (classic / fruity / premium)
    const list = $("#profile-list");
    const results = $("#profile-results");
    list.innerHTML = CB.profiles
      .map((m, i) => {
        const n = crops.filter((p) => CB.inProfile(p, m.id)).length;
        return `<button class="mood__btn" type="button" data-profile="${m.id}" aria-pressed="${i === 0}" aria-controls="profile-results"><span>${m.title}<small>${m.desc}</small></span><span class="count num">${n} محاصيل</span></button>`;
      })
      .join("");
    const showProfile = (id) => {
      $$(".mood__btn", list).forEach((b) => b.setAttribute("aria-pressed", b.dataset.profile === id));
      const items = crops.filter((p) => CB.inProfile(p, id)).slice(0, 4);
      results.innerHTML = items.map((p) => cardHTML(p)).join("");
      $$(".tcard", results).forEach((c, i) => { c.classList.add("is-entering"); c.style.animationDelay = `${i * 50}ms`; });
      const pr = CB.profiles.find((x) => x.id === id);
      const more = $("#profile-more");
      more.href = id === "premium" ? "collection.html?cat=premium" : `collection.html?cat=crops&profile=${id}`;
      more.firstChild.textContent = `كل ${pr.title} `;
    };
    list.addEventListener("click", (e) => { const b = e.target.closest("[data-profile]"); b && showProfile(b.dataset.profile); });
    showProfile(CB.profiles[0].id);

    // New & coming rows
    $("#rows").innerHTML = ["samba", "wadi", "peach"]
      .map((id) => {
        const p = CB.find(id);
        const soon = p.status === "soon";
        return `<li class="row" style="--c:${p.color}">
          <span class="row__swatch" aria-hidden="true"></span>
          <h3 class="row__name"><a href="product.html?id=${p.id}">${p.name}</a><small lang="en">${p.nameEn}</small></h3>
          <p class="row__info">${p.origin} · ${p.process} · ${p.notes.slice(0, 3).join("، ")}</p>
          <div class="row__side"><span class="tag">${soon ? "قريباً" : "جديد"}</span>
            ${soon
              ? `<button class="btn btn--line" data-notify="${p.id}">أبلغني عند التوفر</button>`
              : `<button class="btn btn--crema" data-add="${p.id}" data-size="200">أضف · <span class="num">${money(CB.minPrice(p))}</span></button>`}
          </div>
          <img class="row__img" src="${p.images[200]}" alt="" width="170" height="210" loading="lazy">
        </li>`;
      })
      .join("");

    // Premium features
    $("#features").innerHTML = ["spacefruit", "coconut"]
      .map((id, i) => {
        const p = CB.find(id);
        return `<article class="feature ${i % 2 ? "feature--flip" : ""}" style="--c:${p.color}">
          <div class="feature__visual" data-reveal-img><img src="${p.images[200]}" alt="كيس ${esc(p.name)}" width="460" height="576" loading="lazy"></div>
          <div>
            <p class="eyebrow">${I.bean} كمية محدودة</p>
            <h3 class="feature__name">${p.name}<small lang="en">${p.nameEn}</small></h3>
            <p class="feature__line">${p.line}</p>
            <dl class="specs">
              <div><dt>المنشأ</dt><dd>${p.origin}</dd></div>
              <div><dt>المعالجة</dt><dd>${p.process}</dd></div>
              <div><dt>الإيحاءات</dt><dd>${p.notes.join("، ")}</dd></div>
              <div><dt>الارتفاع</dt><dd class="num">${p.altitude}</dd></div>
            </dl>
            <div class="feature__buy">
              <span class="feature__price num">${money(p.sizes[200])} <small class="muted">/ 200 غ</small></span>
              <button class="btn btn--crema" data-add="${p.id}" data-size="200">أضف للسلة</button>
              <a class="link-arrow" href="product.html?id=${p.id}">قصة المحصول ${I.arrow}</a>
            </div>
          </div></article>`;
      })
      .join("");

    // Boxes
    $("#boxes").innerHTML = CB.products
      .filter((p) => p.type === "box")
      .map(
        (p) => `<article class="box">
          <span class="save" aria-hidden="true"><span>وفّر<b class="num">10٪</b></span></span>
          <div class="box__img"><img src="${p.image}" alt="${esc(p.name)} ومحتوياته" width="800" height="550" loading="lazy"></div>
          <h3 class="box__title"><a href="product.html?id=${p.id}">${p.name}</a></h3>
          <ul class="box__includes">${p.includes.map((x) => `<li>${x}</li>`).join("")}</ul>
          <div class="box__foot"><p class="price num">${money(p.price)} <s>${money(p.oldPrice)}</s></p>
            <button class="add-btn" data-add="${p.id}" aria-label="أضف ${esc(p.name)} للسلة">${I.plus} أضف للسلة</button></div>
        </article>`
      )
      .join("");

    // Cups
    $("#cups").innerHTML = CB.products.filter((p) => p.type === "cup").map((p) => cardHTML(p)).join("");

    // Reviews
    const star = (on) => `<svg viewBox="0 0 20 20" aria-hidden="true" class="${on ? "on" : ""}"><path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.7L10 14.8l-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/></svg>`;
    $("#quotes").innerHTML = CB.reviews
      .map((r, i) => {
        const c = CB.find(r.products[0])?.color || "var(--crema)";
        const tags = r.tagLabel
          ? `<a class="review__tag" href="collection.html?cat=premium">${r.tagLabel}</a>`
          : r.products.map((id) => { const p = CB.find(id); return `<a class="review__tag" href="product.html?id=${id}" style="--c:${p.color}">${p.name}</a>`; }).join("");
        return `<article class="review" style="--c:${c}">
          <div class="review__stars" role="img" aria-label="التقييم ${r.rating} من 5">${[1, 2, 3, 4, 5].map((n) => star(n <= r.rating)).join("")}</div>
          <blockquote class="review__text">${esc(r.text)}</blockquote>
          <div class="review__tags">${tags}</div>
          <footer class="review__who">
            <span class="review__avatar" aria-hidden="true">${esc(r.name.trim().charAt(0))}</span>
            <span><strong>${esc(r.name)}</strong><time class="num" datetime="${r.date}">${r.date.split("-").reverse().join("/")}</time></span>
          </footer>
        </article>`;
      })
      .join("");
  };

  /* =========================================================
     COLLECTION
     ========================================================= */
  const initCollection = () => {
    const params = new URLSearchParams(location.search);
    const state = {
      cat: params.get("cat") || "all",
      mood: params.get("profile") || "",
      inStock: false,
      sort: "featured",
    };
    if (state.mood && state.cat === "all") state.cat = "crops";

    const tabs = $("#cat-tabs");
    tabs.innerHTML = CB.categories.map((c) => `<button class="pill" type="button" data-cat="${c.id}">${c.label}</button>`).join("");
    const moods = $("#mood-pills");
    moods.innerHTML = CB.profiles.filter((m) => m.id !== "premium").map((m) => `<button class="pill" type="button" data-m="${m.id}">${m.label}</button>`).join("");

    const grid = $("#grid");
    const render = () => {
      $$("[data-cat]", tabs).forEach((b) => b.setAttribute("aria-pressed", b.dataset.cat === state.cat));
      $$("[data-m]", moods).forEach((b) => b.setAttribute("aria-pressed", b.dataset.m === state.mood));
      const cropCat = ["all", "crops", "premium"].includes(state.cat);
      $("#mood-wrap").hidden = !cropCat;

      let items = CB.products.filter((p) => {
        if (state.cat === "crops" && p.type !== "crop") return false;
        if (state.cat === "premium" && !(p.type === "crop" && p.premium)) return false;
        if (state.cat === "boxes" && p.type !== "box") return false;
        if (state.cat === "cups" && p.type !== "cup") return false;
        if (state.mood && cropCat && !CB.inProfile(p, state.mood)) return false;
        if (state.inStock && p.status === "soon") return false;
        return true;
      });
      if (state.sort === "asc") items.sort((a, b) => CB.minPrice(a) - CB.minPrice(b));
      if (state.sort === "desc") items.sort((a, b) => CB.minPrice(b) - CB.minPrice(a));

      const cat = CB.categories.find((c) => c.id === state.cat);
      document.querySelectorAll(".nav a").forEach((a) => a.toggleAttribute("aria-current", a.href.includes(`cat=${state.cat}`)));
      $("#col-title").textContent = cat ? cat.label : "كل المنتجات";
      $("#count").textContent = `${items.length} منتج`;
      grid.innerHTML = items.length
        ? items.map((p) => cardHTML(p)).join("")
        : `<p class="empty">لا توجد منتجات بهذا الاختيار. جرّب إزالة أحد الفلاتر.</p>`;

      const q = new URLSearchParams();
      if (state.cat !== "all") q.set("cat", state.cat);
      if (state.mood) q.set("profile", state.mood);
      history.replaceState(null, "", `${location.pathname}${q.toString() ? "?" + q : ""}`);
    };

    tabs.addEventListener("click", (e) => { const b = e.target.closest("[data-cat]"); if (!b) return; state.cat = b.dataset.cat; render(); });
    moods.addEventListener("click", (e) => { const b = e.target.closest("[data-m]"); if (!b) return; state.mood = state.mood === b.dataset.m ? "" : b.dataset.m; render(); });
    $("#in-stock").addEventListener("change", (e) => { state.inStock = e.target.checked; render(); });
    $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
    render();
  };

  /* =========================================================
     PRODUCT (+ crop story template)
     ========================================================= */
  const initProduct = () => {
    const id = new URLSearchParams(location.search).get("id") || "spacefruit";
    const p = CB.find(id) || CB.find("spacefruit");
    const root = $("#pdp");
    document.title = `${p.name} | كود البن`;
    $("#crumb-name").textContent = p.name;
    const isCrop = p.type === "crop";
    const sizes = isCrop ? Object.keys(p.sizes) : [];
    const soon = p.status === "soon";
    const firstImg = isCrop ? p.images[200] : p.image;
    const catLink = isCrop ? (p.premium ? "premium" : "crops") : p.type === "box" ? "boxes" : "cups";
    $("#crumb-cat").href = `collection.html?cat=${catLink}`;
    $("#crumb-cat").textContent = CB.categories.find((c) => c.id === catLink).label;

    root.innerHTML = `
      <div class="pdp__gallery ${isCrop ? "" : "is-wide"}" style="--c:${p.color || "var(--crema)"}">
        ${stamp(p)}
        <img id="pdp-img" src="${firstImg}" alt="${esc(p.name)}" width="560" height="700" fetchpriority="high">
      </div>
      <div class="pdp__info">
        ${p.type === "box" ? `<p class="eyebrow">${I.bean} بوكس هدية · خصم 10٪</p>` : isCrop ? `<p class="eyebrow">${I.bean} ${p.premium ? "من المحاصيل الفاخرة" : "محصول"}</p>` : ""}
        <h1 class="pdp__title">${p.name}${p.nameEn ? `<small lang="en">${p.nameEn}</small>` : ""}</h1>
        ${p.line ? `<p class="pdp__line">${p.line}</p>` : ""}
        <p class="pdp__price num" aria-live="polite"><span id="pdp-price">${money(isCrop ? p.sizes[sizes[0]] : p.price)}</span>${p.oldPrice ? `<s>${money(p.oldPrice)}</s>` : ""}${p.unit ? `<small>${p.unit}</small>` : ""}</p>
        ${isCrop ? `<div><span class="field-label" id="w-label">الوزن</span>
          <div class="seg" role="radiogroup" aria-labelledby="w-label">
            ${sizes.map((s, i) => `<label><input type="radio" name="size" value="${s}" ${i === 0 ? "checked" : ""}><span class="num">${sizeLabel(s)}</span></label>`).join("")}
          </div>${sizes.length === 1 ? `<p class="note" style="margin-top:6px">متوفر بوزن 200 غ حالياً.</p>` : ""}</div>` : ""}
        ${p.includes ? `<div><span class="field-label">داخل البوكس</span><ul class="chips">${p.includes.map((x) => `<li>${x}</li>`).join("")}</ul></div>` : ""}
        <div class="buy-row">
          ${soon
            ? `<button class="btn btn--line" disabled>قريباً</button><button class="btn btn--crema" data-notify="${p.id}">أبلغني عند التوفر</button>`
            : `<div class="qty" role="group" aria-label="الكمية"><button type="button" id="q-plus" aria-label="زيادة">+</button><output id="q" class="num">1</output><button type="button" id="q-minus" aria-label="إنقاص">−</button></div>
               <button class="btn btn--crema" id="pdp-add">أضف للسلة</button>`}
        </div>
        <ul class="pdp__perks">
          <li>${I.bean} محمصة سعودية 100٪</li>
          <li>${I.bean} الدفع عند الاستلام، مدى، Apple Pay، وتمارا</li>
          <li>${I.bean} الاستلام من خزائن ريدبوكس، أو الشحن لكل مدن المملكة ودول الخليج</li>
        </ul>
        ${isCrop ? `<section class="label" style="--c:${p.color}" aria-labelledby="label-h">
          <h2 id="label-h">بطاقة المحصول <span lang="en">${p.nameEn}</span></h2>
          <dl>
            <div><dt>المنشأ</dt><dd>${p.origin}</dd></div>
            <div><dt>المعالجة</dt><dd>${p.process}</dd></div>
            ${p.variety ? `<div><dt>السلالة</dt><dd>${p.variety}</dd></div>` : ""}
            <div><dt>الارتفاع</dt><dd class="num">${p.altitude}</dd></div>
            <div><dt>الإيحاءات</dt><dd>${p.notes.join("، ")}</dd></div>
            ${p.roast ? `<div><dt>التحميص</dt><dd>${p.roast}</dd></div>` : ""}
            ${p.score ? `<div><dt>تقييم الكوب</dt><dd class="num">${p.score}</dd></div>` : ""}
          </dl></section>` : ""}
      </div>`;

    // Size switch updates price + image
    let size = sizes[0];
    $$('input[name="size"]', root).forEach((r) =>
      r.addEventListener("change", () => {
        size = r.value;
        $("#pdp-price").textContent = money(p.sizes[size]);
        const img = $("#pdp-img");
        const src = p.images[size] || p.images[200];
        if (img.getAttribute("src") !== src) { img.style.opacity = 0; setTimeout(() => { img.src = src; img.style.opacity = 1; }, 180); }
      })
    );
    let qty = 1;
    const out = $("#q");
    if (out) {
      $("#q-plus").addEventListener("click", () => (out.textContent = ++qty));
      $("#q-minus").addEventListener("click", () => (out.textContent = qty = Math.max(1, qty - 1)));
      $("#pdp-add").addEventListener("click", () => addToCart(p.id, size, qty));
    }

    // Crop story template
    const story = $("#story");
    if (isCrop) {
      const espresso = p.profile === "classic" && p.origin === "البرازيل";
      story.style.setProperty("--c", p.color);
      story.innerHTML = `
        <div>
          <p class="eyebrow">${I.bean} قصة المحصول</p>
          <p class="story__quote">${p.line}</p>
        </div>
        <div class="story__body">
          ${p.story.map((para) => `<p>${para}</p>`).join("")}
          <h2 class="h2" style="font-size:var(--fs-xl);color:var(--milk);margin-top:var(--s-4)">طريقة التحضير المقترحة</h2>
          <dl class="brew">
            ${espresso
              ? `<div><dt>الطريقة</dt><dd>إسبريسو</dd></div><div><dt>القهوة</dt><dd class="num">18 غ</dd></div><div><dt>الناتج</dt><dd class="num">36 غ</dd></div><div><dt>الوقت</dt><dd class="num">27–30 ث</dd></div>`
              : `<div><dt>الطريقة</dt><dd lang="en">V60</dd></div><div><dt>القهوة</dt><dd class="num">15 غ</dd></div><div><dt>الماء</dt><dd class="num">250 مل · 93°</dd></div><div><dt>الوقت</dt><dd class="num">2:45–3:15</dd></div>`}
          </dl>
          <span class="draft-note">وصفة عامة مقترحة، بحاجة تأكيد</span>
        </div>`;
    } else story.remove();

    // Related
    const rel = crops.filter((x) => x.id !== p.id && x.status !== "soon").slice(0, 4);
    $("#related").innerHTML = rel.map((x) => cardHTML(x)).join("");
  };

  /* =========================================================
     CART PAGE
     ========================================================= */
  const renderCartPage = () => {
    const root = $("#cart");
    if (!root) return;
    const t = totals();
    if (!cart.length) {
      root.innerHTML = `<div class="empty" style="grid-column:1/-1"><p style="font-family:var(--f-display);font-size:var(--fs-xl);color:var(--milk)">سلتك فارغة</p><p>لكل ذائقة كود. ابدأ باختيار محصولك.</p><p style="margin-top:var(--s-4)"><a class="btn btn--crema" href="collection.html">تصفّح المحاصيل</a></p></div>`;
      return;
    }
    root.innerHTML = `
      <section aria-labelledby="items-h"><h2 id="items-h" class="sr-only">المنتجات</h2><ul>${cart.map(lineHTML).join("")}</ul>
        <p style="margin-top:var(--s-4)"><a class="link-arrow" href="collection.html">أكمل التسوق ${I.arrow}</a></p></section>
      <aside class="summary" aria-labelledby="sum-h">
        <h2 id="sum-h">ملخص الطلب</h2>
        <div class="sum-row"><span class="muted">المجموع الفرعي (<span class="num">${t.count}</span>)</span><span class="num">${money(t.sub)}</span></div>
        ${t.saved ? `<div class="sum-row save-row"><span>وفّرت مع خصم البوكسات</span><span class="num">${money(t.saved)}</span></div>` : ""}
        <div class="sum-row"><span class="muted">الشحن</span><span class="muted">يُحسب عند إتمام الطلب</span></div>
        <hr>
        <div class="sum-row sum-row--total"><span>الإجمالي</span><span class="num">${money(t.sub)}</span></div>
        <p class="note">قسّمها على 4 دفعات مع تمارا.</p>
        <button class="btn btn--crema btn--block" data-checkout>إتمام الطلب</button>
        <p class="placeholder-note">نسخة تجريبية: سيُربط الدفع بمتجر زد</p>
      </aside>`;
  };

  /* ---------- Boot ---------- */
  renderCount();
  if (page === "home") initHome();
  if (page === "collection") initCollection();
  if (page === "product") initProduct();
  if (page === "cart") renderCartPage();

  // Soft reveal for collection tiles and product grids (CSS transition, no GSAP)
  if (!reduceMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    const watch = () => $$(".col-tile, .grid .tcard, .cups .tcard, .review").forEach((el, i) => {
      if (el.dataset.rv) return;
      el.dataset.rv = 1; el.classList.add("rv"); el.style.transitionDelay = `${(i % 4) * 60}ms`; io.observe(el);
    });
    watch();
    const g = $("#grid"); if (g) new MutationObserver(watch).observe(g, { childList: true });
  }

  // Crops slider: native swipe/scroll, arrows for mouse users (RTL: "next" moves left)
  const sliderVp = $(".hero__viewport");
  if (sliderVp) {
    const step = () => { const c = $(".tcard", sliderVp); return c ? c.offsetWidth + 24 : sliderVp.clientWidth * 0.8; };
    $$("[data-slide]").forEach((b) => b.addEventListener("click", () => {
      sliderVp.scrollBy({ left: (b.dataset.slide === "next" ? -1 : 1) * step(), behavior: reduceMotion ? "auto" : "smooth" });
    }));
    const sync = () => {
      const max = sliderVp.scrollWidth - sliderVp.clientWidth;
      const pos = Math.abs(sliderVp.scrollLeft);
      const prev = $('[data-slide="prev"]'); const next = $('[data-slide="next"]');
      if (prev) prev.disabled = pos < 4;
      if (next) next.disabled = pos > max - 4;
    };
    sliderVp.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    requestAnimationFrame(sync);
  }

  /* =========================================================
     MOTION (GSAP + ScrollTrigger). Skipped on reduced motion.
     ========================================================= */
  if (!window.gsap || reduceMotion) return;
  gsap.registerPlugin(ScrollTrigger);
  const headerH = () => ($(".header") ? $(".header").offsetHeight : 0);

  // Trace lines draw as they enter, bean pops at the end
  $$(".trace").filter((svg) => !svg.closest(".hero__thread")).forEach((svg) => {
    const path = $("path", svg);
    const bean = $("g", svg);
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.set(bean, { scale: 0, transformOrigin: "50% 50%" });
    const tl = gsap.timeline({ scrollTrigger: { trigger: svg, start: "top 90%", end: "top 45%", scrub: 0.5 } });
    tl.to(path, { strokeDashoffset: 0, ease: "none" }).to(bean, { scale: 1, duration: 0.15, ease: "back.out(3)" });
  });

  // Video hero: title in. The crops slider below has no GSAP (native swipe).
  if ($(".vhero")) gsap.from(".vhero__content > *", { y: 24, opacity: 0, duration: 0.8, stagger: 0.1, ease: "power3.out" });

  // Process: pin and step through farm → cup
  const proc = $(".process");
  if (proc) {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 960px) and (not (pointer: coarse))", () => {
      proc.classList.add("is-pinned");
      const steps = $$(".step", proc);
      const big = $(".process__big", proc);
      const bar = $(".process__bar span", proc);
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut", duration: 1 },
        scrollTrigger: {
          trigger: proc, pin: true, start: () => `top ${headerH()}`, end: () => `+=${steps.length * 70}%`, scrub: 0.5,
          onUpdate: (s) => {
            const i = Math.min(steps.length - 1, Math.floor(s.progress * steps.length));
            if (big) big.textContent = `0${i + 1}`;
            if (bar) bar.style.transform = `scaleX(${s.progress})`;
          },
        },
      });
      steps.forEach((st, i) => {
        if (!i) return;
        tl.to(steps[i - 1], { opacity: 0, y: -24 }).fromTo(st, { opacity: 0, y: 24 }, { opacity: 1, y: 0 }, "<0.3");
      });
      tl.to({}, { duration: 0.6 }); // hold on the last step
      return () => { proc.classList.remove("is-pinned"); gsap.set(steps, { clearProps: "all" }); };
    });
  }

  // Premium visuals: paper card unveils from the right edge
  $$("[data-reveal-img]").forEach((el) => {
    gsap.from(el, {
      clipPath: "inset(0 0 0 100%)", duration: 0.9, ease: "power3.inOut",
      scrollTrigger: { trigger: el, start: "top 80%" },
    });
    gsap.from($("img", el), { scale: 1.08, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 80%" } });
  });

  // Boxes: the two boxes arrive with a slight offset, not the same fade
  $$(".box").forEach((b, i) => {
    gsap.from(b, { y: 60 + i * 40, opacity: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: b, start: "top 85%" } });
  });

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();
