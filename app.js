/* =========================================================
   GameXpress — app.js
   Hash-routed single-page shop. Cart and wishlist are saved
   in localStorage so they survive a page refresh.
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Images (swap these paths for your own cover art) ---------- */
  var IMG = Object.assign({
    neon: "images/neon.jpg",
    warrior: "images/warrior.jpg",
    forest: "images/forest.jpg",
    car: "images/car.jpg",
    space: "images/space.jpg",
    fantasy: "images/fantasy.jpg"
  }, window.GX_IMAGES || {});
  var IMG_KEYS = ["neon", "warrior", "car", "fantasy", "forest", "space"];

  /* ---------- Platforms ---------- */
  var PLATFORMS = {
    ps4: {
      name: "PlayStation 4", tag: "PS4", accent: "#2d8cff", img: "neon",
      kicker: "The PS4 collection",
      desc: "Legendary adventures. Unmissable classics. Rediscover the games that made a generation.",
      tagline: "The classics never stop."
    },
    ps5: {
      name: "PlayStation 5", tag: "PS5", accent: "#a855f7", img: "space",
      kicker: "The PS5 collection",
      desc: "Bigger worlds. Bolder stories. Your next-generation collection starts here.",
      tagline: "Next-level worlds await."
    },
    switch2: {
      name: "Nintendo Switch 2", tag: "Switch 2", accent: "#f87171", img: "fantasy",
      kicker: "The Switch 2 collection",
      desc: "Big adventures, wherever you play. Discover a world of colorful possibilities.",
      tagline: "More ways to play together."
    }
  };
  var PLATFORM_ORDER = ["ps4", "ps5", "switch2"];

  /* ---------- Catalog ----------
     price = current price, was = original price (only when on sale)
     year  = used for the "Newest" sort                                */
  var GAMES = [
    // PlayStation 4
    g("ps4", "Grand Theft Auto V", "Action adventure", 22.49, 29.99, "neon", 2014),
    g("ps4", "Marvel’s Spider-Man", "Action adventure", 29.99, 0, "neon", 2018),
    g("ps4", "God of War (2018)", "Action adventure", 19.99, 0, "warrior", 2018),
    g("ps4", "Horizon Zero Dawn", "Action adventure", 14.99, 19.99, "forest", 2017),
    g("ps4", "Uncharted 4: A Thief’s End", "Action adventure", 22.49, 0, "neon", 2016),
    g("ps4", "The Last of Us Remastered", "Action adventure", 29.99, 0, "space", 2014),
    g("ps4", "The Last of Us Part II", "Action adventure", 19.99, 26.65, "space", 2020),
    g("ps4", "Minecraft: PlayStation 4 Edition", "Sandbox", 14.99, 0, "fantasy", 2014),
    g("ps4", "Call of Duty: Black Ops III", "Action adventure", 22.49, 0, "neon", 2015),
    g("ps4", "Call of Duty: WWII", "Action adventure", 29.99, 39.99, "neon", 2017),
    g("ps4", "Gran Turismo Sport", "Racing & sports", 19.99, 0, "car", 2017),
    g("ps4", "The Witcher 3: Wild Hunt", "Action adventure", 14.99, 0, "warrior", 2015),
    // PlayStation 5
    g("ps5", "Marvel’s Spider-Man 2", "Action adventure", 44.99, 59.99, "neon", 2023),
    g("ps5", "God of War Ragnarök", "Action adventure", 59.99, 0, "warrior", 2022),
    g("ps5", "Gran Turismo 7", "Racing & sports", 44.99, 59.99, "car", 2022),
    g("ps5", "Horizon Forbidden West", "Action adventure", 49.99, 66.65, "forest", 2022),
    g("ps5", "EA Sports FC", "Racing & sports", 44.99, 0, "neon", 2025, { versions: ["FC 24", "FC 25", "FC 26"] }),
    g("ps5", "Resident Evil 4 Remake", "Action adventure", 59.99, 0, "space", 2023),
    g("ps5", "Helldivers 2", "Action adventure", 44.99, 59.99, "space", 2024),
    g("ps5", "Black Myth: Wukong", "Action adventure", 49.99, 66.65, "warrior", 2024),
    // Nintendo Switch 2
    g("switch2", "Mario Kart World", "Racing & sports", 44.99, 59.99, "fantasy", 2025),
    g("switch2", "The Legend of Zelda: Ocarina of Time", "Action adventure", 59.99, 0, "forest", 2025),
    g("switch2", "Pokémon Pokopia", "Sandbox", 44.99, 0, "fantasy", 2026),
    g("switch2", "Donkey Kong Bananza", "Action adventure", 49.99, 66.65, "fantasy", 2025),
    g("switch2", "Pokémon Legends: Z-A – Switch 2 Edition", "Action adventure", 44.99, 0, "fantasy", 2025),
    g("switch2", "Splatoon Raiders", "Action adventure", 59.99, 0, "neon", 2026),
    g("switch2", "Kirby Air Riders", "Racing & sports", 44.99, 59.99, "fantasy", 2025),
    g("switch2", "Fire Emblem: Fortune’s Weave", "Action adventure", 49.99, 0, "warrior", 2026),
    g("switch2", "Super Mario Party Jamboree – Switch 2 Edition", "Action adventure", 44.99, 0, "fantasy", 2025),
    g("switch2", "Star Fox (2026)", "Action adventure", 59.99, 79.99, "space", 2026)
  ];
  GAMES.forEach(function (game, i) { game.rank = i; });

  var DELUXE_EXTRA = 15;
  var PROMO_CODE = "LEVELUP10";
  var PROMO_VALUE = 10;

  function g(platform, title, genre, price, was, img, year, extra) {
    return Object.assign({
      id: slug(title), platform: platform, title: title, genre: genre,
      price: price, was: was || 0, img: img, year: year, rating: 4.9, reviews: 284
    }, extra || {});
  }
  function slug(s) {
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  function byId(id) { return GAMES.find(function (x) { return x.id === id; }); }
  function money(n) { return "$" + n.toFixed(2); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function shuffle(arr) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pctOff(game) { return game.was ? Math.round((1 - game.price / game.was) * 100) : 0; }
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- State (persisted) ---------- */
  var store = {
    get: function (k, fallback) { try { var v = localStorage.getItem("gx:" + k); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } },
    set: function (k, v) { try { localStorage.setItem("gx:" + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  var state = {
    cart: store.get("cart", []),          // [{ key, id, edition, version, qty }]
    wishlist: store.get("wishlist", []),  // [id]
    promo: store.get("promo", false),
    lastOrder: store.get("lastOrder", null)
  };
  // Drop anything that no longer exists in the catalog
  state.cart = state.cart.filter(function (i) { return byId(i.id); });
  state.wishlist = state.wishlist.filter(byId);

  function save() {
    store.set("cart", state.cart);
    store.set("wishlist", state.wishlist);
    store.set("promo", state.promo);
    store.set("lastOrder", state.lastOrder);
  }

  function unitPrice(item) { var game = byId(item.id); return game.price + (item.edition === "Deluxe" ? DELUXE_EXTRA : 0); }
  function cartCount() { return state.cart.reduce(function (n, i) { return n + i.qty; }, 0); }
  function subtotal() { return state.cart.reduce(function (n, i) { return n + unitPrice(i) * i.qty; }, 0); }
  function discount() { return state.promo ? Math.min(PROMO_VALUE, subtotal()) : 0; }
  function total() { return Math.max(0, subtotal() - discount()); }
  function inCart(id) { return state.cart.some(function (i) { return i.id === id; }); }
  function inWish(id) { return state.wishlist.indexOf(id) !== -1; }

  function addToCart(id, opts) {
    opts = opts || {};
    var game = byId(id); if (!game) return;
    var edition = opts.edition || "Standard";
    var version = opts.version || (game.versions ? game.versions[game.versions.length - 1] : "");
    var key = id + "|" + edition + "|" + version;
    var existing = state.cart.find(function (i) { return i.key === key; });
    if (existing) existing.qty = Math.min(10, existing.qty + (opts.qty || 1));
    else state.cart.push({ key: key, id: id, edition: edition, version: version, qty: opts.qty || 1 });
    save(); syncUI(true, false);
    if (!opts.silent) toast("Added to cart", game.title, "cart");
  }
  function removeFromCart(key) {
    state.cart = state.cart.filter(function (i) { return i.key !== key; });
    if (!state.cart.length) state.promo = false;
    save(); syncUI(true, false);
  }
  function toggleWish(id) {
    var game = byId(id); if (!game) return;
    if (inWish(id)) {
      state.wishlist = state.wishlist.filter(function (x) { return x !== id; });
      toast("Removed from wishlist", game.title, "info");
    } else {
      state.wishlist.push(id);
      toast("Added to wishlist", game.title, "wish");
    }
    save(); syncUI(false, true);
  }

  /* ---------- Icons ---------- */
  var ICON = {
    heart: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    arrowL: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    out: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4.5h-4.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M7 5l12 7-12 7z"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M13 3L5 14h6l-1 7 8-11h-6z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/></svg>',
    chat: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 5h14v10H9l-4 4z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    filter: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
    cart: '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/></svg>',
    pad: '<svg viewBox="0 0 64 40" width="58" height="36" aria-hidden="true" stroke-width="3"><path d="M18 4h28c8 0 14 6 15 14l1 9c1 6-3 10-8 10-4 0-6-3-8-6l-2-3H20l-2 3c-2 3-4 6-8 6-5 0-9-4-8-10l1-9C4 10 10 4 18 4z"/><path d="M18 14v10M13 19h10"/><circle cx="44" cy="16" r="1.6" class="fill"/><circle cx="49" cy="22" r="1.6" class="fill"/></svg>'
  };

  /* ---------- Game card ---------- */
  function cardHTML(game, opts) {
    opts = opts || {};
    var p = PLATFORMS[game.platform];
    var href = "#game-" + game.id;
    var tag = opts.rank ? '<span class="rank-tag">#' + opts.rank + " Best seller / " + p.tag + "</span>" : p.tag;
    return '' +
      '<article class="card" data-card="' + game.id + '">' +
        '<a class="card-media" href="' + href + '" aria-label="View ' + esc(game.title) + '">' +
          '<img src="' + IMG[game.img] + '" alt="" loading="lazy">' +
          '<span class="quick-view">View details</span>' +
        '</a>' +
        '<div class="card-body">' +
          '<p class="card-tag">' + tag + '</p>' +
          '<h3 class="card-title"><a href="' + href + '">' + esc(game.title) + '</a></h3>' +
          '<p class="card-genre">' + esc(game.genre) + '</p>' +
          '<p class="rating">★ ' + game.rating + ' · ' + game.reviews + ' reviews</p>' +
          '<div class="price-row"><span class="price">' + money(game.price) + '</span>' +
            (game.was ? '<span class="was">' + money(game.was) + '</span><span class="off">−' + pctOff(game) + '%</span>' : '') +
          '</div>' +
          '<div class="card-actions">' + cartBtnHTML(game.id) + wishBtnHTML(game.id) + '</div>' +
          (opts.removable ? '<button class="btn btn-ghost btn-block card-remove" data-action="wish-remove" data-id="' + game.id + '">Remove</button>' : '') +
        '</div>' +
      '</article>';
  }
  function cartBtnHTML(id) {
    return inCart(id)
      ? '<a class="btn btn-success" href="#cart" data-cart-btn="' + id + '">' + ICON.check + ' In Cart</a>'
      : '<button class="btn btn-primary" data-action="add" data-id="' + id + '" data-cart-btn="' + id + '">Add to Cart</button>';
  }
  function wishBtnHTML(id) {
    var on = inWish(id);
    return '<button class="heart-btn' + (on ? ' on' : '') + '" data-action="wish" data-id="' + id + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove from wishlist' : 'Add to wishlist') + '">' + ICON.heart + '</button>';
  }

  /* Refresh badges and every card on screen without re-rendering the page */
  function syncUI(cartChanged, wishChanged) {
    $$("[data-cart-count]").forEach(function (el) { el.textContent = cartCount(); if (cartChanged) bump(el); });
    $$("[data-wish-count]").forEach(function (el) { el.textContent = state.wishlist.length; if (wishChanged) bump(el); });
    $$("[data-cart-btn]").forEach(function (el) {
      var id = el.getAttribute("data-cart-btn");
      if (inCart(id) !== el.classList.contains("btn-success")) el.outerHTML = cartBtnHTML(id);
    });
    $$('.heart-btn[data-id]').forEach(function (el) {
      var id = el.getAttribute("data-id"), on = inWish(id);
      if (el.classList.contains("on") !== on) { el.classList.toggle("on", on); el.classList.add("pop"); setTimeout(function () { el.classList.remove("pop"); }, 400); }
      el.setAttribute("aria-pressed", on);
      el.setAttribute("aria-label", on ? "Remove from wishlist" : "Add to wishlist");
    });
    $$("[data-pd-wish]").forEach(function (el) {
      var on = inWish(el.getAttribute("data-pd-wish"));
      el.classList.toggle("on", on);
      el.querySelector("span").textContent = on ? "Saved to wishlist" : "Save to wishlist";
    });
    renderMiniCart();
    // Pages that are views of the cart or wishlist re-render fully
    var r = currentRoute();
    if ((cartChanged && (r === "cart")) || (r === "wishlist")) render(false);
  }
  function bump(el) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }

  function renderMiniCart() {
    var box = $("#miniCart"); if (!box) return;
    if (!state.cart.length) {
      box.innerHTML = '<h3>Your cart</h3><p class="muted">Your cart is empty. Find a game you love and add it here.</p><a href="#categories" class="btn btn-primary">Browse games ' + ICON.arrow + '</a>';
      return;
    }
    var items = state.cart.slice(0, 3).map(function (i) {
      var game = byId(i.id);
      return '<a class="mini-item" href="#game-' + game.id + '"><img src="' + IMG[game.img] + '" alt=""><div><strong>' + esc(game.title) + '</strong><span>' + (i.qty > 1 ? i.qty + ' × ' : '') + money(unitPrice(i)) + '</span></div></a>';
    }).join("");
    var more = state.cart.length > 3 ? '<p class="muted small">+ ' + (state.cart.length - 3) + ' more</p>' : '';
    box.innerHTML = '<h3>Your cart</h3>' + items + more + '<p class="mini-total">' + money(total()) + '</p>' +
      '<a href="#cart" class="btn btn-primary">View cart ' + ICON.arrow + '</a><a href="#categories" class="btn btn-ghost">Continue browsing</a>';
  }

  /* ---------- Toasts ---------- */
  function toast(title, detail, kind) {
    var zone = $("#toasts");
    var el = document.createElement("div");
    el.className = "toast " + (kind === "cart" ? "" : kind || "");
    var link = kind === "cart" ? '<a href="#cart">View cart</a>' : kind === "wish" ? '<a href="#wishlist">View</a>' : '';
    el.innerHTML = '<span class="t-icon">' + (kind === "wish" ? ICON.heart : ICON.check) + '</span><div>' + esc(title) + (detail ? '<div class="muted small" style="font-weight:500">' + esc(detail) + '</div>' : '') + '</div>' + link;
    zone.appendChild(el);
    while (zone.children.length > 3) zone.removeChild(zone.firstChild);
    setTimeout(function () { el.classList.add("out"); setTimeout(function () { el.remove(); }, 220); }, 2600);
  }

  /* ---------- Small templates ---------- */
  function crumbs(list) {
    return '<nav class="breadcrumb" aria-label="Breadcrumb">' + list.map(function (c, i) {
      var last = i === list.length - 1;
      return (i ? '<span class="sep" aria-hidden="true">/</span>' : '') + (last || !c[1] ? '<span aria-current="page">' + esc(c[0]) + '</span>' : '<a href="' + c[1] + '">' + esc(c[0]) + '</a>');
    }).join("") + '</nav>';
  }
  function platformCards(asCategoryPage) {
    return PLATFORM_ORDER.map(function (key) {
      var p = PLATFORMS[key], count = GAMES.filter(function (x) { return x.platform === key; }).length;
      if (asCategoryPage) {
        return '<a class="platform-card cat-card" href="#' + key + '" style="--accent:' + p.accent + '">' +
          '<div class="cat-img"><img src="' + IMG[p.img] + '" alt="" loading="lazy"></div>' +
          '<div class="cat-shapes" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" stroke-width="5"><path d="M12 4v16M4 12h16"/></svg><svg viewBox="0 0 24 24" width="26" height="26" stroke-width="1.6"><circle cx="12" cy="12" r="10"/></svg></div>' +
          '<h3>' + p.name + '</h3><p>' + count + ' games · Instant digital delivery</p>' +
          '<span class="btn btn-primary">Browse ' + p.tag + ' ' + ICON.arrow + '</span></a>';
      }
      return '<a class="platform-card" href="#' + key + '" style="--accent:' + p.accent + '">' +
        '<span class="pad-icon">' + ICON.pad + '</span>' +
        '<span class="meta">' + count + ' games</span><h3>' + p.name + '</h3><p>' + p.tagline + '</p>' +
        '<span class="btn btn-ghost">Browse games ' + ICON.out + '</span></a>';
    }).join("");
  }

  /* =========================================================
     PAGES
     ========================================================= */
  var HERO_SLIDES = [
    { img: "neon", kicker: "Next-level play. Zero wait.", title: "Your next adventure.<br>Delivered instantly.", lead: "Discover your next obsession. The biggest games, the best deals, straight to your screen.", primary: "#categories", secondary: "#ps5" },
    { img: "warrior", kicker: "New on PlayStation 5", title: "Legends are<br>forged here.", lead: "God of War Ragnarök, Black Myth: Wukong and more next-gen worlds, ready to download.", primary: "#ps5", secondary: "#ps4" },
    { img: "fantasy", kicker: "Fresh for Switch 2", title: "Bigger worlds.<br>Better together.", lead: "Mario Kart World, Donkey Kong Bananza and more ways to play with friends.", primary: "#switch2", secondary: "#categories" }
  ];
  var home = { forYou: null, deals: null, best: null, slide: 0, timer: null, countdown: null };

  function renderHome() {
    if (!home.forYou) home.forYou = shuffle(GAMES).slice(0, 8);
    if (!home.deals) home.deals = shuffle(GAMES.filter(function (x) { return x.was; })).slice(0, 8);
    if (!home.best) home.best = shuffle(GAMES).slice(0, 4);
    var s = HERO_SLIDES[home.slide];
    return '' +
      '<div class="container">' +
        '<section class="hero" id="hero" aria-roledescription="carousel" aria-label="Featured">' +
          '<div class="hero-copy"><div class="hero-copy-inner">' +
            '<p class="kicker" data-h="kicker">' + s.kicker + '</p>' +
            '<h1 data-h="title">' + s.title + '</h1>' +
            '<p class="lead" data-h="lead">' + s.lead + '</p>' +
            '<div class="hero-actions"><a class="btn btn-primary" data-h="primary" href="' + s.primary + '">Shop Now ' + ICON.arrow + '</a><a class="btn btn-dark" data-h="secondary" href="' + s.secondary + '">Explore games</a></div>' +
            '</div>' +
            '<div class="hero-dots" role="tablist" aria-label="Choose slide">' + HERO_SLIDES.map(function (_, i) {
              return '<button class="hero-dot' + (i === home.slide ? ' active' : '') + '" role="tab" aria-selected="' + (i === home.slide) + '" aria-label="Slide ' + (i + 1) + '" data-slide="' + i + '"></button>';
            }).join("") + '</div>' +
          '</div>' +
          '<div class="hero-media"><img src="' + IMG[s.img] + '" alt="" data-h="img"></div>' +
        '</section>' +
        '<div class="trust"><span>' + ICON.bolt + ' Instant digital delivery</span><span>' + ICON.check + ' 100% secure checkout</span><span>' + ICON.chat + ' Player-first support</span></div>' +

        '<section class="section" aria-labelledby="fy">' +
          '<div class="section-head"><div><p class="kicker">Picked for your next session</p><h2 id="fy">For You</h2></div>' +
            '<button class="btn btn-ghost" data-action="shuffle" aria-label="Show different games">' + ICON.refresh + '<span class="sr-only">Refresh</span></button></div>' +
          '<div class="row-scroll" id="forYouRow">' + home.forYou.map(function (x) { return cardHTML(x); }).join("") + '</div>' +
          '<div class="section-head" style="margin:14px 0 0;align-items:center"><p class="muted small">New favorites are one click away.</p>' +
            '<div style="display:flex;gap:8px"><button class="icon-btn" data-scroll="forYouRow" data-dir="-1" aria-label="Scroll left">' + ICON.arrowL + '</button><button class="icon-btn" data-scroll="forYouRow" data-dir="1" aria-label="Scroll right">' + ICON.arrow + '</button></div></div>' +
        '</section>' +

        '<section class="section" aria-labelledby="sbp">' +
          '<div class="section-head"><div><p class="kicker">Pick your playground</p><h2 id="sbp">Shop by Platform</h2></div></div>' +
          '<div class="platforms">' + platformCards(false) + '</div>' +
        '</section>' +

        '<section class="section" aria-labelledby="hd">' +
          '<div class="section-head"><div><p class="kicker">Big games. Smaller prices.</p><h2 id="hd">Hot Deals</h2></div>' +
            '<div style="display:flex;gap:8px"><button class="icon-btn" data-scroll="dealsRow" data-dir="-1" aria-label="Scroll left">' + ICON.arrowL + '</button><button class="icon-btn" data-scroll="dealsRow" data-dir="1" aria-label="Scroll right">' + ICON.arrow + '</button></div></div>' +
          '<p class="timer">Deals end in <b id="countdown">--:--:--</b></p>' +
          '<div class="row-scroll" id="dealsRow">' + home.deals.map(function (x) { return cardHTML(x); }).join("") + '</div>' +
        '</section>' +

        '<section class="section" aria-labelledby="bs">' +
          '<div class="section-head"><div><p class="kicker">The community has spoken</p><h2 id="bs">Best Sellers</h2></div>' +
            '<a class="btn btn-ghost" href="#categories">View all ' + ICON.arrow + '</a></div>' +
          '<div class="grid">' + home.best.map(function (x, i) { return cardHTML(x, { rank: i + 1 }); }).join("") + '</div>' +
        '</section>' +
      '</div>';
  }
  function afterHome() {
    startCountdown();
    stopHero();
    if (!reduceMotion) home.timer = setInterval(function () { setSlide((home.slide + 1) % HERO_SLIDES.length); }, 6500);
    var hero = $("#hero");
    hero.addEventListener("mouseenter", stopHero);
    hero.addEventListener("focusin", stopHero);
  }
  function stopHero() { if (home.timer) { clearInterval(home.timer); home.timer = null; } }
  function setSlide(i) {
    var hero = $("#hero"); if (!hero || i === home.slide) return;
    home.slide = i;
    var s = HERO_SLIDES[i];
    hero.classList.add("fading");
    setTimeout(function () {
      $('[data-h="kicker"]', hero).textContent = s.kicker;
      $('[data-h="title"]', hero).innerHTML = s.title;
      $('[data-h="lead"]', hero).textContent = s.lead;
      $('[data-h="primary"]', hero).setAttribute("href", s.primary);
      $('[data-h="secondary"]', hero).setAttribute("href", s.secondary);
      $('[data-h="img"]', hero).src = IMG[s.img];
      $$(".hero-dot", hero).forEach(function (d, j) { d.classList.toggle("active", j === i); d.setAttribute("aria-selected", j === i); });
      hero.classList.remove("fading");
    }, reduceMotion ? 0 : 300);
  }
  function startCountdown() {
    if (home.countdown) clearInterval(home.countdown);
    var end = store.get("dealsEnd", 0);
    if (!end || end < Date.now()) { end = Date.now() + ((12 * 60 + 34) * 60 + 56) * 1000; store.set("dealsEnd", end); }
    function tick() {
      var el = $("#countdown"); if (!el) { clearInterval(home.countdown); return; }
      var left = Math.max(0, end - Date.now());
      if (!left) { end = Date.now() + 24 * 3600 * 1000; store.set("dealsEnd", end); }
      var sec = Math.floor(left / 1000), h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), ss = sec % 60;
      el.textContent = [h, m, ss].map(function (n) { return String(n).padStart(2, "0"); }).join(" : ");
    }
    tick(); home.countdown = setInterval(tick, 1000);
  }

  function renderCategories() {
    return '<div class="container">' + crumbs([["Home", "#home"], ["Categories"]]) +
      '<p class="kicker">Your platform. Your next adventure.</p><h1 class="page-title">Categories</h1>' +
      '<p class="page-sub" style="margin-bottom:28px">Three platforms. Endless possibilities. Find your next favorite.</p>' +
      '<div class="platforms">' + platformCards(true) + '</div></div>';
  }

  /* ----- Category page (one template for all platforms) ----- */
  var filters = {};
  function getFilters(key) { return filters[key] || (filters[key] = { genre: "all", price: "any", sale: false, sort: "popular" }); }
  function filteredGames(key) {
    var f = getFilters(key);
    var list = GAMES.filter(function (x) {
      return x.platform === key &&
        (f.genre === "all" || x.genre === f.genre) &&
        (f.price === "any" || x.price < Number(f.price)) &&
        (!f.sale || x.was);
    });
    var sorters = {
      popular: function (a, b) { return a.rank - b.rank; },
      newest: function (a, b) { return b.year - a.year || a.rank - b.rank; },
      low: function (a, b) { return a.price - b.price; },
      high: function (a, b) { return b.price - a.price; }
    };
    return list.sort(sorters[f.sort]);
  }
  function genresFor(key) {
    var set = []; GAMES.forEach(function (x) { if (x.platform === key && set.indexOf(x.genre) === -1) set.push(x.genre); });
    return set;
  }
  function renderCategory(key) {
    var p = PLATFORMS[key], f = getFilters(key);
    var genreOpts = '<option value="all">Genre: All</option>' + genresFor(key).map(function (gn) { return '<option value="' + esc(gn) + '"' + (f.genre === gn ? ' selected' : '') + '>Genre: ' + esc(gn) + '</option>'; }).join("");
    var priceOpts = [["any", "Price: Any"], ["25", "Under $25"], ["50", "Under $50"]].map(function (o) { return '<option value="' + o[0] + '"' + (f.price === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join("");
    var sortOpts = [["popular", "Sort: Popular"], ["newest", "Sort: Newest"], ["low", "Price: Low to High"], ["high", "Price: High to Low"]].map(function (o) { return '<option value="' + o[0] + '"' + (f.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join("");
    var otherKeys = PLATFORM_ORDER.filter(function (k) { return k !== key; });
    return '<div class="container" style="--accent:' + p.accent + '">' +
      crumbs([["Home", "#home"], ["Categories", "#categories"], [p.name]]) +
      '<header class="cat-banner"><p class="kicker">' + p.kicker + '</p><h1>' + p.name + '</h1><p>' + p.desc + '</p></header>' +
      '<div class="filter-bar">' +
        '<label class="select-wrap"><span class="sr-only">Genre</span><select data-filter="genre">' + genreOpts + '</select></label>' +
        '<label class="select-wrap"><span class="sr-only">Price</span><select data-filter="price">' + priceOpts + '</select></label>' +
        '<button class="toggle" data-filter-toggle="sale" aria-pressed="' + f.sale + '"><span class="dot"></span>On Sale</button>' +
        '<label class="select-wrap"><span class="sr-only">Sort</span><select data-filter="sort">' + sortOpts + '</select></label>' +
      '</div>' +
      '<div class="mobile-filter-btn"><button class="btn btn-ghost" data-action="open-filters">' + ICON.filter + ' Filter</button>' +
        '<label class="select-wrap" style="flex:1"><span class="sr-only">Sort</span><select data-filter="sort" style="height:44px">' + sortOpts + '</select></label></div>' +
      '<div id="catResults"></div>' +
      '<div class="caught-up"><p>You’re all caught up. Your next adventure is above.</p>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap">' + otherKeys.map(function (k) { return '<a class="btn btn-ghost" href="#' + k + '">Explore ' + PLATFORMS[k].name + ' ' + ICON.arrow + '</a>'; }).join("") + '</div></div>' +
      '</div>';
  }
  function renderCatResults(key) {
    var box = $("#catResults"); if (!box) return;
    var list = filteredGames(key);
    box.innerHTML = '<p class="result-meta">' + list.length + (list.length === 1 ? ' game' : ' games') + ' · Find your next favorite</p>' +
      '<div class="grid">' + (list.length ? list.map(function (x) { return cardHTML(x); }).join("") :
        '<div class="empty-results"><p>No games match these filters.</p><button class="btn btn-primary" data-action="reset-filters">Reset filters</button></div>') + '</div>';
  }
  function openFilterSheet(key) {
    var f = getFilters(key);
    var chips = function (name, opts, cls) {
      return '<div class="chip-group ' + (cls || '') + '">' + opts.map(function (o) {
        return '<button class="chip" data-sheet="' + name + '" data-val="' + esc(o[0]) + '" aria-pressed="' + (f[name] === o[0]) + '">' + esc(o[1]) + '</button>';
      }).join("") + '</div>';
    };
    $("#filterSheetBody").innerHTML = '<h2 id="filterTitle">Filter games</h2>' +
      '<p class="sheet-label">Genre</p>' + chips("genre", [["all", "All"]].concat(genresFor(key).map(function (gn) { return [gn, gn]; }))) +
      '<p class="sheet-label">Price</p>' + chips("price", [["any", "Any"], ["25", "Under $25"], ["50", "Under $50"]], "three") +
      '<button class="toggle" data-sheet-toggle="sale" aria-pressed="' + f.sale + '" style="margin-bottom:12px"><span class="dot"></span>On Sale</button>' +
      '<button class="btn btn-ghost btn-block" data-action="reset-filters">Reset filters</button>' +
      '<button class="btn btn-primary btn-block" data-close>Show games ' + ICON.arrow + '</button>';
    openModal("filterSheet");
  }

  /* ----- Game details ----- */
  var pd = { id: null, edition: "Standard", version: "", qty: 1, img: null };
  function renderGame(id) {
    var game = byId(id);
    if (!game) return renderNotFound();
    if (pd.id !== id) pd = { id: id, edition: "Standard", version: game.versions ? game.versions[game.versions.length - 1] : "", qty: 1, img: game.img };
    var p = PLATFORMS[game.platform];
    var gallery = [game.img].concat(IMG_KEYS.filter(function (k) { return k !== game.img; }).slice(0, 3));
    var related = GAMES.filter(function (x) { return x.platform === game.platform && x.id !== id; });
    var start = related.findIndex(function (x) { return x.rank > game.rank; });
    related = related.slice(Math.max(0, start)).concat(related.slice(0, Math.max(0, start))).slice(0, 4);
    var price = game.price + (pd.edition === "Deluxe" ? DELUXE_EXTRA : 0);
    var wished = inWish(id);
    return '<div class="container">' +
      crumbs([["Home", "#home"], ["Categories", "#categories"], [p.name, "#" + game.platform], [game.title]]) +
      '<div class="pd">' +
        '<div>' +
          '<div class="gallery-main"><img id="pdMain" src="' + IMG[pd.img] + '" alt="' + esc(game.title) + ' artwork"></div>' +
          '<div class="thumbs">' + gallery.map(function (k, i) { return '<button class="thumb' + (k === pd.img ? ' active' : '') + '" data-thumb="' + k + '" aria-label="Show image ' + (i + 1) + '"><img src="' + IMG[k] + '" alt=""></button>'; }).join("") + '</div>' +
          '<button class="btn btn-ghost trailer-btn" data-open="trailerModal">' + ICON.play + ' Watch trailer</button>' +
        '</div>' +
        '<div>' +
          '<p class="pd-tag">' + p.tag + ' / Digital download</p>' +
          '<h1>' + esc(game.title) + '</h1>' +
          '<p class="pd-rating">★ ' + game.rating + ' &nbsp;(' + game.reviews + ' player reviews)</p>' +
          '<div class="pd-price-row"><span class="pd-price" id="pdPrice">' + money(price) + '</span>' +
            (game.was ? '<span class="pd-save">−' + pctOff(game) + '% · <s>' + money(game.was + (pd.edition === "Deluxe" ? DELUXE_EXTRA : 0)) + '</s></span>' : '<span class="muted small">' + pd.edition + ' edition</span>') + '</div>' +
          '<p class="stock">In Stock – Instant Digital Delivery</p>' +
          '<p class="opt-label">' + pd.edition + '</p>' +
          '<div class="opt-row">' + ["Standard", "Deluxe"].map(function (e) {
            return '<button class="opt" data-edition="' + e + '" aria-pressed="' + (pd.edition === e) + '">' + e + (pd.edition === e ? ' ✓' : '') + '<small>' + (e === "Deluxe" ? '+' + money(DELUXE_EXTRA) : 'Base game') + '</small></button>';
          }).join("") + '</div>' +
          (game.versions ? '<p class="opt-label">Version</p><div class="opt-row">' + game.versions.map(function (v) {
            return '<button class="opt" data-version="' + v + '" aria-pressed="' + (pd.version === v) + '">' + v + '</button>';
          }).join("") + '</div>' : '') +
          '<div class="qty" role="group" aria-label="Quantity"><button data-qty="-1" aria-label="Decrease quantity">–</button><output id="pdQty">' + pd.qty + '</output><button data-qty="1" aria-label="Increase quantity">+</button></div>' +
          '<div class="pd-actions" id="pdActions">' +
            '<button class="btn btn-primary btn-lg" data-action="buy-now">Buy Now ' + ICON.arrow + '</button>' +
            '<button class="btn btn-primary btn-lg" data-action="pd-add" id="pdAdd">Add to Cart</button>' +
          '</div>' +
          '<button class="btn btn-ghost btn-block pd-wish' + (wished ? ' on' : '') + '" data-action="wish-pd" data-pd-wish="' + id + '">' + ICON.heart + ' <span>' + (wished ? 'Saved to wishlist' : 'Save to wishlist') + '</span></button>' +
          '<p class="pd-note">✓ Secure payments &nbsp;·&nbsp; ϟ Instant key delivery</p>' +
        '</div>' +
      '</div>' +
      '<div class="pd-lower">' +
        '<section class="about-game"><h2>About this game</h2>' +
          '<p>' + esc(game.title) + ' belongs in your next gaming session. Discover a new favorite in our ' + p.name + ' collection, whether you are returning to a familiar world or trying something different. Choose your edition, add it to your collection, and get ready to play.</p>' +
          '<p>Your digital game key is sent to your email after checkout, with clear activation guidance and player-first support when you need a hand. Please check platform compatibility, regional availability, and edition details before purchasing.</p>' +
          '<h3>Key features</h3><ul><li>Your next adventure, ready when you are</li><li>Digital game key delivered to your inbox</li><li>Secure checkout with player-first support</li></ul>' +
          '<div class="tags"><span>' + esc(game.genre) + '</span>·<span>' + p.tag + '</span>·<span>Digital edition</span></div>' +
        '</section>' +
        '<aside class="specs"><h2>Game specifications</h2><dl>' +
          '<div><dt>Platform</dt><dd>' + p.name + '</dd></div>' +
          '<div><dt>Publisher</dt><dd>Listed with activation key</dd></div>' +
          '<div><dt>Release date</dt><dd>Regional listing applies</dd></div>' +
          '<div><dt>Age rating</dt><dd>Check local age guidance</dd></div>' +
          '<div><dt>Players</dt><dd>Varies by game mode</dd></div>' +
          '<div><dt>Genre</dt><dd>' + esc(game.genre) + '</dd></div>' +
        '</dl></aside>' +
      '</div>' +
      '<section class="section"><div class="section-head"><h2>You May Also Like</h2></div>' +
        '<div class="grid">' + related.map(function (x) { return cardHTML(x); }).join("") + '</div></section>' +
      '</div>' +
      '<div class="buy-bar" id="buyBar"><div class="bb-price"><strong id="bbPrice">' + money(price * pd.qty) + '</strong><span>' + pd.edition + (pd.qty > 1 ? ' × ' + pd.qty : '') + '</span></div>' +
        '<button class="btn btn-ghost" data-action="pd-add">Add to Cart</button><button class="btn btn-primary" data-action="buy-now">Buy Now</button></div>';
  }
  var buyObserver = null; // holds the scroll handler for the mobile buy bar
  function afterGame() {
    $("#main .page").classList.add("has-buybar");
    var target = $("#pdActions"), bar = $("#buyBar");
    if (!target || !bar) return;
    buyObserver = function () { bar.classList.toggle("show", target.getBoundingClientRect().bottom < 0); };
    window.addEventListener("scroll", buyObserver, { passive: true });
    buyObserver();
  }

  /* ----- Cart ----- */
  function renderCart() {
    var head = crumbs([["Home", "#home"], ["Cart"]]) + '<p class="kicker">Lock in your next adventure</p><h1 class="page-title">Your Cart</h1><p class="page-sub">Instant delivery. No waiting. More playing.</p>';
    if (!state.cart.length) {
      return '<div class="container">' + head + '<div class="empty">' + ICON.cart.replace('width="17" height="17"', 'width="56" height="56"') +
        '<h2>Your cart is empty</h2><p>Add a game from any platform and it will show up here.</p><a class="btn btn-primary" href="#categories">Start Shopping ' + ICON.arrow + '</a></div></div>';
    }
    var items = state.cart.map(function (i) {
      var game = byId(i.id), p = PLATFORMS[game.platform];
      return '<article class="cart-item">' +
        '<a href="#game-' + game.id + '"><img src="' + IMG[game.img] + '" alt=""></a>' +
        '<div><h3><a href="#game-' + game.id + '">' + esc(game.title) + '</a></h3>' +
          '<p class="ci-meta">' + p.tag + ' • Digital key</p>' +
          '<p class="ci-edition">' + i.edition + (i.version ? ' · ' + i.version : '') + '</p>' +
          '<button class="btn btn-ghost" data-action="move-wish" data-key="' + esc(i.key) + '">' + ICON.heart + ' Move to Wishlist</button></div>' +
        '<div class="ci-right">' +
          '<div class="qty" role="group" aria-label="Quantity for ' + esc(game.title) + '"><button data-cart-qty="-1" data-key="' + esc(i.key) + '" aria-label="Decrease">–</button><output>' + i.qty + '</output><button data-cart-qty="1" data-key="' + esc(i.key) + '" aria-label="Increase">+</button></div>' +
          '<p class="ci-price">' + money(unitPrice(i) * i.qty) + '</p>' +
          '<button class="btn btn-ghost remove-btn" data-action="remove" data-key="' + esc(i.key) + '" aria-label="Remove ' + esc(game.title) + '">' + ICON.trash + ' <span>Remove</span></button>' +
        '</div></article>';
    }).join("");
    return '<div class="container">' + head +
      '<div class="cart-layout"><div class="cart-list">' + items +
        '<a class="btn btn-ghost btn-block cart-continue" href="#categories">' + ICON.arrowL + ' Continue Shopping</a></div>' +
        '<div class="stack-sm">' + summaryHTML() +
        '<div class="mobile-total"><small>Total</small><strong>' + money(total()) + '</strong></div></div>' +
      '</div></div>';
  }
  function summaryHTML() {
    return '<aside class="summary"><h2>Order Summary</h2>' +
      '<div class="sum-row"><span>Subtotal (USD)</span><span>' + money(subtotal()) + '</span></div>' +
      '<div class="sum-row discount"><span>Discount</span><span>' + (discount() ? '−' : '') + money(discount()) + '</span></div>' +
      '<div class="divider"></div>' +
      '<form class="promo" data-form="promo" novalidate><label class="sr-only" for="promoInput">Promo code</label><input class="input" id="promoInput" placeholder="Promo code" value="' + (state.promo ? PROMO_CODE : '') + '" autocomplete="off"><button class="btn btn-ghost" type="submit">' + (state.promo ? 'Remove' : 'Apply') + '</button></form>' +
      '<p class="promo-hint' + (state.promo ? ' ok' : '') + '" id="promoHint">' + (state.promo ? PROMO_CODE + ' applied: ' + money(PROMO_VALUE) + ' off this order.' : 'Use ' + PROMO_CODE + ' for ' + money(PROMO_VALUE) + ' off this order.') + '</p>' +
      '<div class="sum-total"><span>Total (USD)</span><strong>' + money(total()) + '</strong></div>' +
      '<a class="btn btn-primary btn-block btn-lg" href="#checkout">Proceed to Checkout ' + ICON.arrow + '</a>' +
      '<p class="secure-note">' + ICON.shield + ' Secure checkout · Instant digital delivery</p></aside>';
  }

  /* ----- Wishlist ----- */
  function renderWishlist() {
    var head = crumbs([["Home", "#home"], ["My Wishlist"]]) + '<p class="kicker">Saved for your next session</p><h1 class="page-title">My Wishlist</h1>';
    if (!state.wishlist.length) {
      return '<div class="container">' + head + '<div class="empty">' + ICON.heart.replace('width="16" height="16"', 'width="56" height="56"') +
        '<h2>Your wishlist is empty</h2><p>Tap the heart on any game to save it for later.</p><a class="btn btn-primary" href="#categories">Browse Games ' + ICON.arrow + '</a></div></div>';
    }
    return '<div class="container">' + head +
      '<p class="wish-count">' + ICON.heart + ' ' + state.wishlist.length + (state.wishlist.length === 1 ? ' game' : ' games') + '</p>' +
      '<div class="wish-actions"><button class="btn btn-primary" data-action="move-all">Move All to Cart</button><a class="btn btn-ghost" href="#categories">Continue Shopping ' + ICON.arrow + '</a></div>' +
      '<div class="grid">' + state.wishlist.map(function (id) { return cardHTML(byId(id), { removable: true }); }).join("") + '</div>' +
      '<p class="wish-note">✦ Great games, ready when you are. Your saved picks stay right here.</p></div>';
  }

  /* ----- Checkout ----- */
  var checkout = { method: "card" };
  function renderCheckout() {
    var head = crumbs([["Home", "#home"], ["Cart", "#cart"], ["Checkout"]]) + '<p class="kicker">One step closer to play</p><h1 class="page-title">Checkout</h1><p class="page-sub">Your next adventure starts with a secure checkout.</p>';
    if (!state.cart.length) {
      return '<div class="container">' + head + '<div class="empty"><h2>Your cart is empty</h2><p>Add a game before you check out.</p><a class="btn btn-primary" href="#categories">Start Shopping ' + ICON.arrow + '</a></div></div>';
    }
    var orderItems = state.cart.map(function (i) {
      var game = byId(i.id);
      return '<div class="order-item"><img src="' + IMG[game.img] + '" alt=""><div><h4>' + esc(game.title) + '</h4><p>' + i.edition + (i.version ? ' · ' + i.version : '') + '</p>' +
        '<p class="line">' + PLATFORMS[game.platform].tag + ' · ' + money(unitPrice(i)) + ' each</p><p class="line">Quantity ' + i.qty + '</p></div></div>';
    }).join("");
    var card = checkout.method === "card";
    return '<div class="container">' + head +
      '<div class="steps" aria-label="Checkout steps"><span class="on" id="step1">1 Details</span><span class="next" id="step2">2 Payment</span><span>3 Done</span></div>' +
      '<div class="co-layout">' +
        '<form class="panel" data-form="checkout" novalidate>' +
          '<h2>01 / Delivery details</h2><p class="muted">Your game keys will be delivered to this email.</p>' +
          field("coEmail", "Email for game key delivery", '<input class="input" id="coEmail" type="email" autocomplete="email" placeholder="you@example.com" required>', "Double-check your email. Your key arrives instantly.") +
          '<div class="divider"></div>' +
          '<h2>02 / Payment method</h2>' +
          '<button type="button" class="pay-option" data-method="card" aria-pressed="' + card + '"><span class="dot"></span>Credit or debit card</button>' +
          '<button type="button" class="pay-option" data-method="wallet" aria-pressed="' + !card + '"><span class="dot"></span>E-wallet</button>' +
          (card ?
            field("coName", "Cardholder name", '<input class="input" id="coName" autocomplete="cc-name" placeholder="Alex Player" required>') +
            field("coCard", "Card number", '<input class="input" id="coCard" inputmode="numeric" autocomplete="cc-number" placeholder="4242 4242 4242 4242" maxlength="19" required>') +
            '<div class="field-row">' +
              field("coExp", "Expiry date", '<input class="input" id="coExp" inputmode="numeric" autocomplete="cc-exp" placeholder="MM / YY" maxlength="7" required>') +
              field("coCvc", "Security code", '<input class="input" id="coCvc" inputmode="numeric" autocomplete="cc-csc" placeholder="•••" maxlength="4" required>') +
            '</div>'
            : '<p class="ewallet-note">After you place your order, confirm the payment in your e-wallet app. Your key is sent as soon as it clears.</p>') +
          '<p class="secure-note">' + ICON.shield + ' Payments are encrypted end to end. Your card details are never stored.</p>' +
          '<button class="btn btn-primary btn-block btn-lg" type="submit" style="margin-top:18px">Place Order ' + ICON.arrow + '</button>' +
        '</form>' +
        '<aside class="panel"><h2>Your Order</h2>' + orderItems + '<div class="divider"></div>' +
          '<div class="sum-row"><span>Subtotal (USD)</span><span>' + money(subtotal()) + '</span></div>' +
          '<div class="sum-row discount"><span>Discount</span><span>' + (discount() ? '−' : '') + money(discount()) + '</span></div>' +
          '<div class="sum-total"><span>Total (USD)</span><strong>' + money(total()) + '</strong></div>' +
          '<p class="muted small">By placing your order, you agree to our Terms and digital delivery policy.</p>' +
          '<p class="muted small" style="margin-top:12px">VISA &nbsp; Mastercard &nbsp; PayPal</p></aside>' +
      '</div></div>';
  }
  function field(id, label, control, hint) {
    return '<div class="field"><label for="' + id + '">' + label + '</label>' + control +
      '<p class="err-msg" id="' + id + 'Err" aria-live="polite"></p>' + (hint ? '<p class="muted small" style="margin:-4px 0 0">' + hint + '</p>' : '') + '</div>';
  }

  function renderConfirmation() {
    var o = state.lastOrder;
    if (!o) return '<div class="container"><div class="empty"><h2>No recent order</h2><p>Your confirmation shows up here after checkout.</p><a class="btn btn-primary" href="#home">Back to Home</a></div></div>';
    return '<div class="container"><div class="confirm">' +
      '<svg class="check" viewBox="0 0 24 24" width="76" height="76" stroke-width="3" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>' +
      '<h1>You’re ready to play.</h1><p class="sent">Your game key has been sent to your email</p><p class="email">' + esc(o.email) + '</p>' +
      '<div class="panel"><p class="order-no">Order #' + o.no + '</p><h2 style="font-size:24px">Thanks for shopping with GameXpress.</h2>' +
        '<p class="muted" style="margin-bottom:16px">Your digital keys and activation instructions are ready in your inbox. Check your spam folder if you do not see them.</p>' +
        '<div class="sum-total" style="margin:0"><span>Total paid</span><strong>' + money(o.total) + '</strong></div>' +
        '<div class="divider"></div><p class="muted small">Need a hand? Our player-first support team is here for you.</p></div>' +
      '<a class="btn btn-primary btn-lg" href="#home">Back to Home</a></div></div>';
  }

  function renderAbout() {
    return '<div class="container"><section class="about"><div class="bar"></div><h1>About GameXpress</h1>' +
      '<p>GameXpress is a game store built for players, by people who’d rather be playing. We bring together the latest releases, fan favorites, and daily deals across PS4, PS5, and Nintendo — all in one fast, safe shop. No waiting on shipping: your game key drops instantly after checkout, every payment is protected end to end, and real humans are ready to help whenever something goes wrong. Hunting a new release, a hidden gem, or a bargain classic? GameXpress keeps you stocked, so you can get back to the game.</p>' +
      '</section></div>';
  }

  var contactSent = false;
  function renderContact() {
    var form = contactSent
      ? '<div class="panel success-box">' + '<svg viewBox="0 0 24 24" width="56" height="56" stroke-width="2.6" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg>' +
        '<h2>Message sent!</h2><p>Thanks for reaching out. We’ll reply to your email within one business day.</p><button class="btn btn-ghost" data-action="contact-again">Send another message</button></div>'
      : '<form class="panel" data-form="contact" novalidate><h2>Send us a message</h2>' +
        '<div class="field-row">' + field("ctName", "Name", '<input class="input" id="ctName" autocomplete="name" placeholder="Your name" required>') +
          field("ctEmail", "Email", '<input class="input" id="ctEmail" type="email" autocomplete="email" placeholder="you@example.com" required>') + '</div>' +
        field("ctSubject", "Subject", '<div class="select-shell"><select class="select-field input" id="ctSubject" required><option value="">Choose a subject</option><option>Order issue</option><option>Payment</option><option>Game key</option><option>Other</option></select></div>') +
        field("ctMsg", "Message", '<textarea class="input" id="ctMsg" placeholder="Tell us how we can help..." required></textarea>') +
        '<button class="btn btn-primary btn-block btn-lg" type="submit">Send Message ' + ICON.arrow + '</button>' +
        '<p class="muted small" style="margin-top:14px">Your details stay private. We’ll reply to your email.</p></form>';
    return '<div class="container"><header class="contact-head" style="padding-top:20px"><p class="kicker">Player support</p><h1>Let’s get you back in game.</h1><p class="page-sub">A question, a game key, or something else? We’re here for you.</p></header>' +
      '<div class="contact-layout">' + form +
        '<aside class="panel help-card"><p class="live">Player-first support</p><h2>Real humans.<br>Ready to help.</h2>' +
          '<p class="muted" style="margin:0">For a quicker answer, have your order number handy.</p>' +
          '<p class="lbl">Email us</p><a class="mail" href="mailto:support@gamexpress.com">support@gamexpress.com</a>' +
          '<p class="lbl">Support hours</p><p>Monday–Friday<br>09:00–18:00 UTC</p>' +
          '<button class="btn btn-dark btn-block btn-lg" data-open="chatModal">Start Live Chat ' + ICON.out + '</button></aside>' +
      '</div></div>';
  }

  function renderNotFound() {
    return '<div class="container"><div class="empty"><h2>Page not found</h2><p>That page doesn’t exist. Head back and keep exploring.</p><a class="btn btn-primary" href="#home">Back to Home</a></div></div>';
  }

  /* =========================================================
     ROUTER
     ========================================================= */
  function currentRoute() { return (location.hash || "#home").slice(1) || "home"; }

  function render(scrollTop) {
    var route = currentRoute();
    var main = $("#main");
    var html, after = null, nav = route;
    stopHero();
    if (buyObserver) { window.removeEventListener("scroll", buyObserver); buyObserver = null; }

    if (route === "home") { html = renderHome(); after = afterHome; }
    else if (route === "categories") html = renderCategories();
    else if (PLATFORMS[route]) { html = renderCategory(route); after = function () { renderCatResults(route); }; nav = "categories"; }
    else if (route.indexOf("game-") === 0) { html = renderGame(route.slice(5)); after = afterGame; nav = "categories"; }
    else if (route === "about") html = renderAbout();
    else if (route === "contact") html = renderContact();
    else if (route === "wishlist") html = renderWishlist();
    else if (route === "cart") html = renderCart();
    else if (route === "checkout") { html = renderCheckout(); nav = "cart"; }
    else if (route === "confirmation") html = renderConfirmation();
    else html = renderNotFound();

    var y = window.scrollY;
    main.innerHTML = '<div class="page' + (scrollTop ? ' page-enter' : '') + '">' + html + '</div>';
    if (after) after();

    $$("[data-nav]").forEach(function (el) { el.classList.toggle("active", el.getAttribute("data-nav") === nav); });
    var titles = { home: "Games for PS4, PS5 and Nintendo Switch 2", categories: "Categories", about: "About", contact: "Contact", wishlist: "My Wishlist", cart: "Your Cart", checkout: "Checkout", confirmation: "Order confirmed" };
    var gm = route.indexOf("game-") === 0 && byId(route.slice(5));
    document.title = "GameXpress — " + (gm ? gm.title : PLATFORMS[route] ? PLATFORMS[route].name : titles[route] || "Page not found");

    if (scrollTop) { window.scrollTo(0, 0); main.focus({ preventScroll: true }); }
    else window.scrollTo(0, y);
  }

  window.addEventListener("hashchange", function () { closeAll(); render(true); });

  /* =========================================================
     MODALS, DRAWER, DROPDOWN
     ========================================================= */
  var lastFocus = null;
  function openModal(id) {
    var m = document.getElementById(id); if (!m) return;
    lastFocus = document.activeElement;
    m.hidden = false; document.body.classList.add("locked");
    var f = m.querySelector("input, button, a"); if (f) f.focus();
  }
  function closeModals() {
    var any = false;
    $$(".modal").forEach(function (m) { if (!m.hidden) { m.hidden = true; any = true; } });
    if (any) { document.body.classList.remove("locked"); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  }
  function openDrawer() {
    $("#drawer").classList.add("open"); $("#drawer").setAttribute("aria-hidden", "false");
    $("#drawerOverlay").hidden = false; $("#menuOpen").setAttribute("aria-expanded", "true");
    document.body.classList.add("locked"); $("#menuClose").focus();
  }
  function closeDrawer() {
    if (!$("#drawer").classList.contains("open")) return;
    $("#drawer").classList.remove("open"); $("#drawer").setAttribute("aria-hidden", "true");
    $("#drawerOverlay").hidden = true; $("#menuOpen").setAttribute("aria-expanded", "false");
    document.body.classList.remove("locked");
  }
  function setDropdown(open) {
    $("#catDropdown").classList.toggle("open", open);
    $("#catToggle").setAttribute("aria-expanded", open);
  }
  function closeAll() { closeModals(); closeDrawer(); setDropdown(false); }

  $("#menuOpen").addEventListener("click", openDrawer);
  $("#menuClose").addEventListener("click", closeDrawer);
  $("#drawerOverlay").addEventListener("click", closeDrawer);
  $("#drawerCatToggle").addEventListener("click", function () {
    var sub = $("#drawerSub"), open = sub.hidden;
    sub.hidden = !open; this.setAttribute("aria-expanded", open);
  });
  $("#catToggle").addEventListener("click", function (e) { e.stopPropagation(); setDropdown(!$("#catDropdown").classList.contains("open")); });
  document.addEventListener("click", function (e) { if (!e.target.closest("#catDropdown")) setDropdown(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); });
  $$(".modal").forEach(function (m) { m.addEventListener("click", function (e) { if (e.target === m) closeModals(); }); });

  /* Search */
  $$("[data-open-search]").forEach(function (b) { b.addEventListener("click", function () { closeDrawer(); $("#searchInput").value = ""; $("#searchResults").innerHTML = ""; openModal("searchModal"); }); });
  $("#searchInput").addEventListener("input", function () {
    var q = slug(this.value);
    var box = $("#searchResults");
    if (!q) { box.innerHTML = ""; return; }
    var hits = GAMES.filter(function (x) { return x.id.indexOf(q) !== -1 || slug(x.genre).indexOf(q) !== -1; }).slice(0, 8);
    box.innerHTML = hits.length ? hits.map(function (x) {
      return '<a class="search-hit" href="#game-' + x.id + '"><img src="' + IMG[x.img] + '" alt=""><div><strong>' + esc(x.title) + '</strong><span>' + PLATFORMS[x.platform].tag + ' · ' + money(x.price) + '</span></div></a>';
    }).join("") : '<p class="muted small">No games match “' + esc(this.value) + '”. Try another title.</p>';
  });
  $("#searchInput").addEventListener("keydown", function (e) {
    if (e.key === "Enter") { var first = $("#searchResults a"); if (first) location.hash = first.getAttribute("href"); }
  });

  /* =========================================================
     EVENT DELEGATION
     ========================================================= */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-action],[data-close],[data-open],[data-slide],[data-scroll],[data-thumb],[data-edition],[data-version],[data-qty],[data-cart-qty],[data-filter-toggle],[data-sheet],[data-sheet-toggle],[data-method],[data-toast]");
    if (!t) return;

    if (t.hasAttribute("data-close")) { closeModals(); return; }
    if (t.hasAttribute("data-open")) { openModal(t.getAttribute("data-open")); return; }
    if (t.hasAttribute("data-toast")) { toast(t.getAttribute("data-toast"), "", "info"); return; }
    if (t.hasAttribute("data-slide")) { setSlide(Number(t.getAttribute("data-slide"))); return; }
    if (t.hasAttribute("data-scroll")) {
      var row = document.getElementById(t.getAttribute("data-scroll"));
      row.scrollBy({ left: Number(t.getAttribute("data-dir")) * row.clientWidth * 0.9, behavior: reduceMotion ? "auto" : "smooth" });
      return;
    }

    /* Product details controls */
    if (t.hasAttribute("data-thumb")) {
      pd.img = t.getAttribute("data-thumb");
      $("#pdMain").src = IMG[pd.img];
      $$(".thumb").forEach(function (b) { b.classList.toggle("active", b === t); });
      return;
    }
    if (t.hasAttribute("data-edition")) { pd.edition = t.getAttribute("data-edition"); render(false); return; }
    if (t.hasAttribute("data-version")) { pd.version = t.getAttribute("data-version"); render(false); return; }
    if (t.hasAttribute("data-qty")) {
      pd.qty = Math.min(10, Math.max(1, pd.qty + Number(t.getAttribute("data-qty"))));
      $("#pdQty").textContent = pd.qty;
      var gm = byId(pd.id), unit = gm.price + (pd.edition === "Deluxe" ? DELUXE_EXTRA : 0);
      $("#bbPrice").textContent = money(unit * pd.qty);
      return;
    }

    /* Cart quantity */
    if (t.hasAttribute("data-cart-qty")) {
      var item = state.cart.find(function (i) { return i.key === t.getAttribute("data-key"); });
      if (!item) return;
      item.qty += Number(t.getAttribute("data-cart-qty"));
      if (item.qty < 1) { removeFromCart(item.key); return; }
      item.qty = Math.min(10, item.qty);
      save(); syncUI(true, false);
      return;
    }

    /* Category filters */
    if (t.hasAttribute("data-filter-toggle")) {
      var f = getFilters(currentRoute()); f.sale = !f.sale;
      t.setAttribute("aria-pressed", f.sale); renderCatResults(currentRoute()); return;
    }
    if (t.hasAttribute("data-sheet")) {
      var fs = getFilters(currentRoute()); fs[t.getAttribute("data-sheet")] = t.getAttribute("data-val");
      $$('[data-sheet="' + t.getAttribute("data-sheet") + '"]').forEach(function (c) { c.setAttribute("aria-pressed", c === t); });
      syncFilterControls(); renderCatResults(currentRoute()); return;
    }
    if (t.hasAttribute("data-sheet-toggle")) {
      var fst = getFilters(currentRoute()); fst.sale = !fst.sale;
      t.setAttribute("aria-pressed", fst.sale); syncFilterControls(); renderCatResults(currentRoute()); return;
    }

    /* Checkout payment method */
    if (t.hasAttribute("data-method")) {
      var email = $("#coEmail") ? $("#coEmail").value : "";
      checkout.method = t.getAttribute("data-method"); render(false);
      if ($("#coEmail")) $("#coEmail").value = email;
      return;
    }

    var action = t.getAttribute("data-action"), id = t.getAttribute("data-id");
    switch (action) {
      case "add": addToCart(id); break;
      case "wish": toggleWish(id); break;
      case "wish-remove": toggleWish(id); break;
      case "wish-pd": toggleWish(pd.id); break;
      case "shuffle":
        home.forYou = shuffle(GAMES).slice(0, 8);
        $("#forYouRow").innerHTML = home.forYou.map(function (x) { return cardHTML(x); }).join("");
        $("#forYouRow").scrollLeft = 0;
        break;
      case "pd-add":
        addToCart(pd.id, { edition: pd.edition, version: pd.version, qty: pd.qty });
        var btn = $("#pdAdd");
        if (btn) { btn.classList.replace("btn-primary", "btn-success"); btn.innerHTML = ICON.check + " Added to Cart"; setTimeout(function () { if (btn.isConnected) { btn.classList.replace("btn-success", "btn-primary"); btn.textContent = "Add to Cart"; } }, 1800); }
        break;
      case "buy-now":
        addToCart(pd.id, { edition: pd.edition, version: pd.version, qty: pd.qty, silent: true });
        location.hash = "#checkout";
        break;
      case "remove": {
        var it = state.cart.find(function (i) { return i.key === t.getAttribute("data-key"); });
        removeFromCart(t.getAttribute("data-key"));
        if (it) toast("Removed from cart", byId(it.id).title, "info");
        break;
      }
      case "move-wish": {
        var mv = state.cart.find(function (i) { return i.key === t.getAttribute("data-key"); });
        if (!mv) break;
        if (!inWish(mv.id)) state.wishlist.push(mv.id);
        state.cart = state.cart.filter(function (i) { return i.key !== mv.key; });
        if (!state.cart.length) state.promo = false;
        save(); syncUI(true, true);
        toast("Moved to wishlist", byId(mv.id).title, "wish");
        break;
      }
      case "move-all": {
        var moved = 0;
        state.wishlist.forEach(function (wid) { if (!inCart(wid)) { addToCart(wid, { silent: true }); moved++; } });
        toast(moved ? moved + (moved === 1 ? " game" : " games") + " moved to cart" : "Everything is already in your cart", "", "cart");
        break;
      }
      case "open-filters": openFilterSheet(currentRoute()); break;
      case "reset-filters":
        filters[currentRoute()] = null; getFilters(currentRoute());
        closeModals(); render(false); break;
      case "contact-again": contactSent = false; render(false); break;
    }
  });

  function syncFilterControls() {
    var f = getFilters(currentRoute());
    $$("[data-filter]").forEach(function (s) { s.value = f[s.getAttribute("data-filter")]; });
    var tg = $("[data-filter-toggle]"); if (tg) tg.setAttribute("aria-pressed", f.sale);
  }

  document.addEventListener("change", function (e) {
    var s = e.target.closest("[data-filter]");
    if (!s) return;
    getFilters(currentRoute())[s.getAttribute("data-filter")] = s.value;
    syncFilterControls(); renderCatResults(currentRoute());
  });

  /* Input formatting on checkout */
  document.addEventListener("input", function (e) {
    var el = e.target;
    if (el.id === "coCard") el.value = el.value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
    if (el.id === "coExp") { var d = el.value.replace(/\D/g, "").slice(0, 4); el.value = d.length > 2 ? d.slice(0, 2) + " / " + d.slice(2) : d; }
    if (el.id === "coCvc") el.value = el.value.replace(/\D/g, "").slice(0, 4);
    if (el.id === "coEmail") {
      var ok = validEmail(el.value);
      var s1 = $("#step1"), s2 = $("#step2");
      if (s1 && s2) { s2.className = ok ? "on" : "next"; }
    }
    if (el.classList.contains("invalid")) { el.classList.remove("invalid"); var m = document.getElementById(el.id + "Err"); if (m) m.textContent = ""; }
  });

  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }
  function fail(id, msg) {
    var el = document.getElementById(id), m = document.getElementById(id + "Err");
    if (el) el.classList.add("invalid");
    if (m) m.textContent = msg;
    return false;
  }

  /* Forms */
  document.addEventListener("submit", function (e) {
    var form = e.target, type = form.getAttribute("data-form");
    if (!type) return;
    e.preventDefault();

    if (type === "promo") {
      var hint = $("#promoHint");
      if (state.promo) { state.promo = false; save(); render(false); syncUI(false, false); return; }
      var code = $("#promoInput").value.trim().toUpperCase();
      if (code === PROMO_CODE) { state.promo = true; save(); render(false); syncUI(false, false); toast("Promo applied", money(PROMO_VALUE) + " off your order", "cart"); }
      else { hint.textContent = code ? "That code isn’t valid. Try " + PROMO_CODE + "." : "Enter a promo code first."; hint.className = "promo-hint err"; }
      return;
    }

    if (type === "checkout") {
      var ok = true;
      if (!validEmail($("#coEmail").value)) ok = fail("coEmail", "Enter a valid email so we can send your game key.");
      if (checkout.method === "card") {
        if (!$("#coName").value.trim()) ok = fail("coName", "Enter the name on your card.");
        if ($("#coCard").value.replace(/\s/g, "").length < 16) ok = fail("coCard", "Enter the 16-digit card number.");
        var exp = $("#coExp").value.replace(/\D/g, ""), mm = Number(exp.slice(0, 2));
        if (exp.length !== 4 || mm < 1 || mm > 12) ok = fail("coExp", "Enter the expiry date as MM / YY.");
        if ($("#coCvc").value.length < 3) ok = fail("coCvc", "Enter the 3 or 4 digit code.");
      }
      if (!ok) { var first = $(".invalid"); if (first) first.focus(); return; }
      state.lastOrder = {
        no: "GX-2026-" + String(Math.floor(10000 + Math.random() * 89999)),
        email: $("#coEmail").value.trim(),
        total: total()
      };
      state.cart = []; state.promo = false;
      save(); syncUI(true, false);
      location.hash = "#confirmation";
      return;
    }

    if (type === "contact") {
      var good = true;
      if (!$("#ctName").value.trim()) good = fail("ctName", "Enter your name.");
      if (!validEmail($("#ctEmail").value)) good = fail("ctEmail", "Enter a valid email so we can reply.");
      if (!$("#ctSubject").value) good = fail("ctSubject", "Choose a subject.");
      if ($("#ctMsg").value.trim().length < 10) good = fail("ctMsg", "Tell us a little more (at least 10 characters).");
      if (!good) { var f1 = $(".invalid"); if (f1) f1.focus(); return; }
      contactSent = true; render(false);
      toast("Message sent", "We’ll reply to your email.", "cart");
    }
  });

  /* ---------- Boot ---------- */
  syncUI(false, false);
  render(true);
})();
