(() => {
    "use strict";

    const KEY = "camilatv.marketplace.demo.1";

    const categories = [
        "Todos",
        "Roupas",
        "Acessórios",
        "Colecionáveis",
        "Personalizados",
        "Papelaria"
    ];

    const products = [
        {
            id: "camiseta",
            name: "Camiseta Blue Heart",
            category: "Roupas",
            price: 6990,
            seller: "Studio Blue",
            rating: 4.9,
            count: 18,
            photo: 0,
            featured: true,
            desc: "Camiseta de algodão com ilustração de coração azul.",
            review: "Adorei a combinação de cores!"
        },
        {
            id: "pulseiras",
            name: "Kit de pulseiras Friendship",
            category: "Acessórios",
            price: 2490,
            seller: "Beads & Beats",
            rating: 4.9,
            count: 26,
            photo: 1,
            featured: true,
            desc: "Conjunto artesanal de pulseiras.",
            review: "Pulseiras lindas e delicadas."
        },
        {
            id: "cards",
            name: "Coleção Music Memories",
            category: "Colecionáveis",
            price: 2990,
            seller: "Studio Blue",
            rating: 4.8,
            count: 12,
            photo: 2,
            featured: false,
            desc: "Coleção de cartões com artes musicais.",
            review: "As artes são muito bonitas."
        },
        {
            id: "ecobag",
            name: "Ecobag Blue Love",
            category: "Personalizados",
            price: 4490,
            seller: "Ateliê Aurora",
            rating: 4.9,
            count: 21,
            photo: 3,
            featured: true,
            desc: "Bolsa de tecido com estampa minimalista.",
            review: "Adorei o tamanho e a estampa."
        },
        {
            id: "caneca",
            name: "Caneca Night Star",
            category: "Personalizados",
            price: 3890,
            seller: "Ateliê Aurora",
            rating: 4.7,
            count: 9,
            photo: 4,
            featured: false,
            desc: "Caneca de cerâmica azul-marinho.",
            review: "Muito bonita para presentear."
        },
        {
            id: "adesivos",
            name: "Adesivos Pop Dreams",
            category: "Papelaria",
            price: 1690,
            seller: "Beads & Beats",
            rating: 4.8,
            count: 15,
            photo: 5,
            featured: false,
            desc: "Kit de adesivos com temas musicais.",
            review: "Ótimos para decorar meu caderno."
        }
    ];

    const byId = new Map(products.map(p => [p.id, p]));

    const money = cents =>
        new Intl.NumberFormat("pt-BR", {
            style: "currency",
            currency: "BRL"
        }).format(cents / 100);

    const esc = value =>
        String(value ?? "").replace(/[&<>"']/g, c => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[c]));

    const normalize = value =>
        String(value)
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();

    const defaultState = () => ({
        favorites: [],
        cart: {},
        reviews: {},
        drafts: [],
        orders: []
    });

    function readState() {
        try {
            const raw = JSON.parse(localStorage.getItem(KEY) || "null");

            if (!raw || typeof raw !== "object") {
                return defaultState();
            }

            const result = defaultState();

            if (Array.isArray(raw.favorites)) {
                result.favorites = [...new Set(
                    raw.favorites.filter(id => byId.has(id))
                )];
            }

            for (const [id, qty] of Object.entries(raw.cart || {})) {
                if (byId.has(id) && Number.isInteger(qty) && qty > 0) {
                    result.cart[id] = Math.min(qty, 99);
                }
            }

            for (const [id, reviews] of Object.entries(raw.reviews || {})) {
                if (byId.has(id) && Array.isArray(reviews)) {
                    result.reviews[id] = reviews.filter(r =>
                        r &&
                        typeof r.text === "string" &&
                        Number.isInteger(r.rating) &&
                        r.rating >= 1 &&
                        r.rating <= 5
                    ).slice(-20);
                }
            }

            if (Array.isArray(raw.drafts)) {
                result.drafts = raw.drafts.filter(d =>
                    d &&
                    typeof d.name === "string" &&
                    Number.isFinite(d.price)
                ).slice(0, 30);
            }

            if (Array.isArray(raw.orders)) {
                result.orders = raw.orders.filter(o =>
                    o &&
                    typeof o.id === "string" &&
                    Number.isFinite(o.total) &&
                    Array.isArray(o.items)
                ).slice(0, 20);
            }

            return result;
        } catch {
            return defaultState();
        }
    }

    let state = readState();

    let root;
    let nav;
    let tab;
    let dialog;
    let toastTimer;
    let navObserver;
    let previewURL = null;

    let previousActive = [];
    let suspended = [];

    let currentCategory = "Todos";
    let query = "";
    let sorting = "featured";
    let favoritesOnly = false;
    let mode = "";
    let activeProduct = null;
    let checkoutMethod = "pix";

    function save() {
        try {
            localStorage.setItem(KEY, JSON.stringify(state));
        } catch {
            notify("Não foi possível salvar nesta sessão.");
        }
    }

    const cartQty = () =>
        Object.values(state.cart).reduce((sum, n) => sum + n, 0);

    const cartTotal = () =>
        Object.entries(state.cart).reduce(
            (sum, [id, qty]) =>
                sum + (byId.get(id)?.price || 0) * qty,
            0
        );

    const favorite = id => state.favorites.includes(id);

    // CRIAÇÃO DA INTERFACE

    function init() {
        if (document.getElementById("mic-marketplace")) return;

        nav = document.querySelector(".categories");
        tab = document.getElementById("micNavButton");

        if (!nav || !tab || !nav.contains(tab)) {
            console.error("Menu do Made in Camilliezers não encontrado.");
            return;
        }

        tab.type = "button";
        tab.setAttribute("aria-controls", "mic-marketplace");
        tab.setAttribute("aria-pressed", "false");

        nav.classList.add("mic-categories");

        root = document.createElement("section");
        root.id = "mic-marketplace";
        root.hidden = true;

        root.innerHTML = `
            <div class="mic-wrap">

                <div class="mic-toolbar">

                    <div class="mic-wordmark">
                        <span class="mic-mark">M</span>

                        <div>
                            <div class="mic-brand-name">
                                Made in Camilliezers
                            </div>

                            <div class="mic-muted mic-small">
                                Marketplace Camila TV+
                            </div>
                        </div>
                    </div>

                    <label class="mic-search">
                        <span>⌕</span>

                        <input
                            id="micSearch"
                            type="search"
                            placeholder="Buscar produtos ou lojas..."
                            aria-label="Buscar produtos"
                        >
                    </label>

                    <div class="mic-toolbar-actions">

                        <button class="mic-btn" data-action="favorites">
                            ♡ Favoritos
                            <span id="micFavCount" class="mic-count">0</span>
                        </button>

                        <button class="mic-btn" data-action="cart">
                            Carrinho
                            <span id="micCartCount" class="mic-count">0</span>
                        </button>

                        <button class="mic-btn" data-action="orders">
                            Pedidos
                        </button>

                        <button
                            class="mic-btn mic-btn-primary"
                            data-action="seller"
                        >
                            Anunciar
                        </button>

                    </div>
                </div>

                <div class="mic-notice">
                    Versão demonstrativa. Produtos e avaliações são
                    ilustrativos. Nenhuma cobrança ou venda real
                    será realizada.
                </div>

                <div class="mic-hero" id="micHero">

                    <div class="mic-hero-copy">

                        <h1>Feito por fãs.<br>Para fãs.</h1>

                        <p>
                            Descubra produtos, acessórios e
                            colecionáveis criados pela nossa comunidade.
                        </p>

                        <button class="mic-btn" data-action="browse">
                            Explorar produtos
                        </button>

                    </div>

                    <div class="mic-hero-visual">
                        <div class="mic-hero-img"></div>
                    </div>

                </div>

                <div
                    id="micCategories"
                    class="mic-category-bar"
                ></div>

                <section id="micFeatured" class="mic-featured">

                    <div class="mic-section-head">
                        <div>
                            <h2>Vitrine em destaque</h2>
                            <p>Produtos do plano Publicidade X</p>
                        </div>
                    </div>

                    <div
                        id="micFeaturedGrid"
                        class="mic-featured-grid"
                    ></div>

                </section>

                <section id="micCatalog">

                    <div class="mic-section-head">

                        <div>
                            <h2 id="micCatalogTitle">
                                Todos os produtos
                            </h2>

                            <p id="micResults"></p>
                        </div>

                        <select id="micSort" class="mic-sort">
                            <option value="featured">
                                Destaques primeiro
                            </option>

                            <option value="price-asc">
                                Menor preço
                            </option>

                            <option value="price-desc">
                                Maior preço
                            </option>

                            <option value="rating">
                                Melhor avaliação
                            </option>
                        </select>

                    </div>

                    <div class="mic-grid" id="micCatalogGrid"></div>

                </section>

                <footer class="mic-footer">

                    <div>
                        <strong>Vende criações para fãs?</strong>

                        <p class="mic-small mic-muted">
                            Anúncios a partir de R$ 10,00
                            + 8% por venda.
                        </p>
                    </div>

                    <button
                        class="mic-btn mic-btn-primary"
                        data-action="seller"
                    >
                        Criar meu anúncio
                    </button>

                </footer>

            </div>

            <dialog class="mic-dialog" id="micDialog">

                <div class="mic-dialog-head">

                    <h2 id="micDialogTitle"></h2>

                    <button
                        type="button"
                        class="mic-close"
                        data-action="close-dialog"
                        aria-label="Fechar"
                    >
                        ×
                    </button>

                </div>

                <div
                    id="micDialogBody"
                    class="mic-dialog-body"
                ></div>

            </dialog>

            <div
                class="mic-toast"
                id="micToast"
                role="status"
                hidden
            ></div>
        `;

        document.body.appendChild(root);

        dialog = root.querySelector("#micDialog");

        root.querySelector("#micCategories").innerHTML =
            categories.map(category => `
                <button
                    type="button"
                    class="mic-chip"
                    data-action="category"
                    data-value="${esc(category)}"
                >
                    ${esc(category)}
                </button>
            `).join("");

        if (!tab.hasAttribute("onclick")) {
            tab.addEventListener("click", openMarketplace);
        }

        nav.addEventListener("click", event => {
            const clicked = event.target.closest(".cat-btn");

            if (clicked && clicked !== tab && !root.hidden) {
                closeMarketplace();
            }
        }, true);

        root.addEventListener("click", routeClick);
        root.addEventListener("submit", routeSubmit);

        root.querySelector("#micSearch").addEventListener(
            "input",
            event => {
                query = event.target.value;
                renderCatalog();
            }
        );

        root.querySelector("#micSort").addEventListener(
            "change",
            event => {
                sorting = event.target.value;
                renderCatalog();
            }
        );

        root.addEventListener("change", event => {
            if (event.target.id !== "micSellerPhoto") return;

            clearPreview();

            const file = event.target.files?.[0];
            const img = root.querySelector("#micSellerPreview");

            if (
                file &&
                img &&
                ["image/png", "image/jpeg", "image/webp"].includes(file.type)
            ) {
                previewURL = URL.createObjectURL(file);
                img.src = previewURL;
                img.hidden = false;
            }
        });

        dialog.addEventListener("click", event => {
            if (event.target === dialog) closeDialog();
        });

        dialog.addEventListener("close", () => {
            clearPreview();
            mode = "";
            activeProduct = null;
        });

        window.addEventListener("resize", measureNav);

        if (typeof ResizeObserver === "function") {
            const header = nav.closest("header");

            if (header) {
                navObserver = new ResizeObserver(measureNav);
                navObserver.observe(header);
            }
        }

        renderCatalog();
    }

    // ABRIR E FECHAR A ABA

    function measureNav() {
        if (!root || !nav) return;

        const header = nav.closest("header");

        const fixed =
            header && getComputedStyle(header).position === "fixed";

        root.style.setProperty(
            "--mic-nav-height",
            fixed
                ? Math.ceil(header.getBoundingClientRect().bottom) + "px"
                : "0px"
        );
    }

    function openMarketplace() {
        if (!root) init();

        if (!root || !root.hidden) return;

        previousActive = [
            ...nav.querySelectorAll(".cat-btn.active")
        ].filter(button => button !== tab);

        nav.querySelectorAll(".cat-btn").forEach(button => {
            button.classList.remove("active");
        });

        tab.classList.add("active");
        tab.setAttribute("aria-pressed", "true");

        const header = nav.closest("header");

        suspended = [...document.body.children].filter(element =>
            element !== root &&
            element !== header &&
            !element.contains(nav) &&
            !element.matches(
                "script,style,link,dialog,.modal,[role='dialog'],header"
            )
        );

        suspended.forEach(element => {
            element.setAttribute("data-mic-suspended", "true");
        });

        document.body.classList.add("mic-market-active");

        root.hidden = false;

        measureNav();
        renderCatalog();

        window.scrollTo(0, 0);
    }

    function closeMarketplace() {
        if (!root || root.hidden) return;

        closeDialog();

        suspended.forEach(element => {
            element.removeAttribute("data-mic-suspended");
        });

        suspended = [];

        root.hidden = true;

        document.body.classList.remove("mic-market-active");

        tab.classList.remove("active");
        tab.setAttribute("aria-pressed", "false");

        previousActive.forEach(button => {
            button.classList.add("active");
        });
    }

    window.abrirMadeInCamilliezers = openMarketplace;
    window.fecharMadeInCamilliezers = closeMarketplace;

    // NOTIFICAÇÕES

    function notify(text) {
        if (!root) return;

        const toast = root.querySelector("#micToast");

        toast.textContent = text;
        toast.hidden = false;

        clearTimeout(toastTimer);

        toastTimer = setTimeout(() => {
            toast.hidden = true;
        }, 3200);
    }

    function counts() {
        root.querySelector("#micFavCount").textContent =
            state.favorites.length;

        root.querySelector("#micCartCount").textContent =
            cartQty();

        root.querySelector('[data-action="favorites"]')
            .setAttribute("aria-pressed", String(favoritesOnly));
    }

    // PRODUTOS E CATÁLOGO

    function image(product, button = true) {
        if (button) {
            return `
                <button
                    type="button"
                    class="mic-product-photo mic-photo-${product.photo}"
                    data-action="product"
                    data-id="${product.id}"
                    aria-label="Ver ${esc(product.name)}"
                ></button>
            `;
        }

        return `
            <div
                class="mic-product-photo mic-photo-${product.photo}"
                role="img"
                aria-label="${esc(product.name)}"
            ></div>
        `;
    }

    function freshRating(product) {
        const reviews = state.reviews[product.id] || [];

        const total =
            product.rating * product.count +
            reviews.reduce((sum, review) => sum + review.rating, 0);

        const count = product.count + reviews.length;

        return {
            rating: (total / count).toFixed(1).replace(".", ","),
            count
        };
    }

    function card(product) {
        const score = freshRating(product);

        return `
            <article class="mic-card">

                <div class="mic-photo-wrap">

                    ${image(product)}

                    ${product.featured
                        ? '<span class="mic-promo">PUBLICIDADE X</span>'
                        : ""
                    }

                    <button
                        type="button"
                        class="mic-heart"
                        data-action="toggle-favorite"
                        data-id="${product.id}"
                        aria-pressed="${favorite(product.id)}"
                    >
                        ${favorite(product.id) ? "♥" : "♡"}
                    </button>

                </div>

                <div class="mic-card-body">

                    <span class="mic-small mic-muted">
                        ${esc(product.category)} · ${esc(product.seller)}
                    </span>

                    <button
                        type="button"
                        class="mic-card-title"
                        data-action="product"
                        data-id="${product.id}"
                    >
                        ${esc(product.name)}
                    </button>

                    <div class="mic-rating">
                        ★ ${score.rating}
                        <span class="mic-muted">(${score.count})</span>
                    </div>

                    <div class="mic-price">
                        ${money(product.price)}
                    </div>

                    <button
                        type="button"
                        class="mic-btn mic-btn-primary"
                        data-action="add-cart"
                        data-id="${product.id}"
                    >
                        Adicionar ao carrinho
                    </button>

                </div>

            </article>
        `;
    }

    function renderCatalog() {
        const needle = normalize(query.trim());

        const list = products.filter(product => {
            const matchesCategory =
                currentCategory === "Todos" ||
                product.category === currentCategory;

            const matchesSearch =
                !needle ||
                normalize(
                    product.name + " " +
                    product.category + " " +
                    product.seller
                ).includes(needle);

            const matchesFavorite =
                !favoritesOnly || favorite(product.id);

            return matchesCategory && matchesSearch && matchesFavorite;
        });

        list.sort((a, b) => {
            if (sorting === "price-asc") return a.price - b.price;
            if (sorting === "price-desc") return b.price - a.price;

            if (sorting === "rating") {
                return Number(freshRating(b).rating.replace(",", ".")) -
                    Number(freshRating(a).rating.replace(",", "."));
            }

            return Number(b.featured) - Number(a.featured);
        });

        const showFeatured =
            !needle &&
            currentCategory === "Todos" &&
            !favoritesOnly;

        root.querySelector("#micFeatured").hidden = !showFeatured;

        root.querySelector("#micFeaturedGrid").innerHTML =
            showFeatured
                ? products.filter(p => p.featured).map(card).join("")
                : "";

        root.querySelector("#micCatalogGrid").innerHTML =
            list.length
                ? list.map(card).join("")
                : '<div class="mic-empty">Nenhum produto encontrado.</div>';

        root.querySelector("#micCatalogTitle").textContent =
            favoritesOnly
                ? "Meus favoritos"
                : currentCategory === "Todos"
                    ? "Todos os produtos"
                    : currentCategory;

        root.querySelector("#micResults").textContent =
            list.length === 1
                ? "1 produto"
                : list.length + " produtos";

        root.querySelectorAll("#micCategories button").forEach(button => {
            button.setAttribute(
                "aria-pressed",
                String(button.dataset.value === currentCategory)
            );
        });

        counts();
    }

    // JANELAS INTERNAS

    function clearPreview() {
        if (previewURL) {
            URL.revokeObjectURL(previewURL);
            previewURL = null;
        }

        const img = root?.querySelector("#micSellerPreview");

        if (img) {
            img.removeAttribute("src");
            img.hidden = true;
        }
    }

    function showDialog(title, html, newMode) {
        clearPreview();

        mode = newMode;

        root.querySelector("#micDialogTitle").textContent = title;
        root.querySelector("#micDialogBody").innerHTML = html;

        dialog.scrollTop = 0;

        if (!dialog.open) {
            if (typeof dialog.showModal === "function") {
                dialog.showModal();
            } else {
                dialog.setAttribute("open", "");
            }
        }
    }

    function closeDialog() {
        clearPreview();

        if (dialog?.open) {
            if (typeof dialog.close === "function") {
                dialog.close();
            } else {
                dialog.removeAttribute("open");
            }
        }

        mode = "";
        activeProduct = null;
    }

    // DETALHES E AVALIAÇÕES

    function productDetail(id) {
        const product = byId.get(id);

        if (!product) return;

        activeProduct = id;

        const score = freshRating(product);
        const reviews = state.reviews[id] || [];

        showDialog(product.name, `
            <div class="mic-detail">

                ${image(product, false)}

                <div class="mic-detail-data">

                    <div class="mic-muted mic-small">
                        Loja ${esc(product.seller)}
                    </div>

                    <h3>${esc(product.name)}</h3>

                    <div class="mic-rating">
                        ★ ${score.rating}
                        (${score.count} avaliações ilustrativas/locais)
                    </div>

                    <div class="mic-price">
                        ${money(product.price)}
                    </div>

                    <p>${esc(product.desc)}</p>

                    <p class="mic-small mic-muted">
                        Frete e prazo serão configurados
                        pelo vendedor na integração definitiva.
                    </p>

                    <button
                        class="mic-btn mic-btn-primary"
                        data-action="add-cart"
                        data-id="${id}"
                    >
                        Adicionar ao carrinho
                    </button>

                    <button
                        class="mic-btn"
                        data-action="toggle-favorite"
                        data-id="${id}"
                    >
                        ${favorite(id)
                            ? "♥ Remover dos favoritos"
                            : "♡ Salvar nos favoritos"
                        }
                    </button>

                </div>

            </div>

            <hr class="mic-rule">

            <h3>Avaliações e comentários</h3>

            <div class="mic-review">
                <strong>★ 5/5</strong>

                <span class="mic-small mic-muted">
                    Exemplo fictício
                </span>

                <p>${esc(product.review)}</p>
            </div>

            ${reviews.map(review => `
                <div class="mic-review">
                    <strong>★ ${review.rating}/5</strong>
                    <span class="mic-small mic-muted">
                        Avaliação de teste
                    </span>
                    <p>${esc(review.text)}</p>
                </div>
            `).join("")}

            <form
                id="micReviewForm"
                class="mic-form"
                data-id="${id}"
            >

                <label class="mic-input-label">

                    Avaliação de teste

                    <select name="rating" required>
                        <option value="5">5 — Excelente</option>
                        <option value="4">4 — Muito bom</option>
                        <option value="3">3 — Bom</option>
                        <option value="2">2 — Regular</option>
                        <option value="1">1 — Ruim</option>
                    </select>

                </label>

                <label class="mic-input-label">

                    Comentário

                    <textarea
                        name="comment"
                        rows="3"
                        maxlength="300"
                        required
                        placeholder="Escreva sua avaliação de teste"
                    ></textarea>

                </label>

                <button type="submit" class="mic-btn">
                    Salvar avaliação de teste
                </button>

            </form>
        `, "product");
    }

    // FAVORITOS E CARRINHO

    function toggleFavorite(id) {
        if (!byId.has(id)) return;

        state.favorites = favorite(id)
            ? state.favorites.filter(value => value !== id)
            : [...state.favorites, id];

        save();
        renderCatalog();

        if (mode === "product" && activeProduct) {
            productDetail(activeProduct);
        }

        notify(
            favorite(id)
                ? "Produto salvo nos favoritos."
                : "Produto removido dos favoritos."
        );
    }

    function addCart(id) {
        if (!byId.has(id)) return;

        state.cart[id] = Math.min(
            99,
            (state.cart[id] || 0) + 1
        );

        save();
        counts();

        notify("Produto adicionado ao carrinho.");

        if (mode === "cart") showCart();
        if (mode === "product") productDetail(id);
    }

    function changeQty(id, action) {
        if (!byId.has(id)) return;

        if (action === "remove") {
            delete state.cart[id];
        } else {
            const quantity = Math.min(
                99,
                (state.cart[id] || 0) +
                (action === "plus" ? 1 : -1)
            );

            if (quantity <= 0) {
                delete state.cart[id];
            } else {
                state.cart[id] = quantity;
            }
        }

        save();
        counts();
        showCart();
    }

    function showCart() {
        const entries = Object.entries(state.cart)
            .filter(([id]) => byId.has(id));

        if (!entries.length) {
            showDialog("Seu carrinho", `
                <div class="mic-empty">
                    Seu carrinho está vazio.
                </div>

                <button
                    class="mic-btn mic-btn-primary"
                    data-action="close-dialog"
                >
                    Continuar explorando
                </button>
            `, "cart");

            return;
        }

        showDialog("Seu carrinho", `
            <div class="mic-list">

                ${entries.map(([id, quantity]) => {
                    const product = byId.get(id);

                    return `
                        <div class="mic-list-row">

                            ${image(product, false)}

                            <div>
                                <h3>${esc(product.name)}</h3>

                                <span class="mic-muted mic-small">
                                    ${esc(product.seller)}
                                </span>

                                <p>${money(product.price)} un.</p>

                                <strong>
                                    ${money(product.price * quantity)}
                                </strong>
                            </div>

                            <div class="mic-qty">

                                <button
                                    data-action="minus"
                                    data-id="${id}"
                                >−</button>

                                <span>${quantity}</span>

                                <button
                                    data-action="plus"
                                    data-id="${id}"
                                >+</button>

                                <button
                                    data-action="remove"
                                    data-id="${id}"
                                >×</button>

                            </div>

                        </div>
                    `;
                }).join("")}

            </div>

            <div class="mic-summary">

                <div class="mic-summary-row">
                    <span>Subtotal</span>
                    <strong>${money(cartTotal())}</strong>
                </div>

                <p class="mic-small mic-muted">
                    Frete não incluído nesta simulação.
                </p>

            </div>

            <button
                class="mic-btn mic-btn-primary"
                data-action="checkout"
            >
                Finalizar compra de teste
            </button>

            <button
                class="mic-btn"
                data-action="close-dialog"
            >
                Continuar comprando
            </button>

        `, "cart");
    }

    // CHECKOUT DEMONSTRATIVO

    function showCheckout() {
        if (!cartQty()) {
            showCart();
            return;
        }

        showDialog("Finalizar compra", `

            <div class="mic-notice">
                Checkout demonstrativo. Nenhuma cobrança real será
                realizada. Não informe dados bancários.
            </div>

            <div class="mic-summary">

                <div class="mic-summary-row">
                    <span>Total dos produtos</span>
                    <strong>${money(cartTotal())}</strong>
                </div>

            </div>

            <form id="micCheckoutForm" class="mic-form">

                <fieldset class="mic-fieldset">

                    <legend>Forma de pagamento de teste</legend>

                    <div class="mic-two">

                        <label class="mic-option">

                            <input
                                type="radio"
                                name="payment"
                                value="pix"
                                ${checkoutMethod === "pix" ? "checked" : ""}
                            >

                            <strong>Pix</strong>

                        </label>

                        <label class="mic-option">

                            <input
                                type="radio"
                                name="payment"
                                value="cartao"
                                ${checkoutMethod === "cartao" ? "checked" : ""}
                            >

                            <strong>Cartão</strong>

                        </label>

                    </div>

                </fieldset>

                <button
                    type="submit"
                    class="mic-btn mic-btn-primary"
                >
                    Criar pedido de teste
                </button>

                <button
                    type="button"
                    class="mic-btn"
                    data-action="cart"
                >
                    Voltar ao carrinho
                </button>

            </form>
        `, "checkout");
    }

    function createOrder(data) {
        if (!cartQty()) return;

        checkoutMethod =
            data.get("payment") === "cartao" ? "cartao" : "pix";

        const id = "DEMO-" + Date.now().toString(36).toUpperCase();

        state.orders.unshift({
            id,
            total: cartTotal(),
            items: Object.entries(state.cart).map(([id, qty]) => ({
                id,
                qty
            })),
            method: checkoutMethod,
            date: new Date().toISOString()
        });

        state.orders = state.orders.slice(0, 20);
        state.cart = {};

        save();
        counts();

        showDialog("Pedido de teste criado", `
            <div class="mic-notice">
                ✔ Simulação concluída. Não houve pagamento,
                envio ou venda real.
            </div>

            <div class="mic-summary">
                <strong>${id}</strong>
            </div>

            <button
                class="mic-btn mic-btn-primary"
                data-action="orders"
            >
                Ver meus pedidos
            </button>
        `, "order");
    }

    function showOrders() {
        const rows = state.orders.map(order => `
            <div class="mic-draft">

                <div class="mic-summary-row">
                    <strong>${esc(order.id)}</strong>
                    <strong>${money(order.total)}</strong>
                </div>

                <p class="mic-small mic-muted">
                    Pedido demonstrativo — sem cobrança
                </p>

                <p>
                    ${order.items
                        .filter(item => item && byId.has(item.id))
                        .map(item =>
                            esc(byId.get(item.id).name) +
                            " × " + esc(item.qty)
                        ).join(" · ")
                    }
                </p>

            </div>
        `).join("");

        showDialog("Meus pedidos", `
            <div class="mic-notice">
                Os pedidos de teste ficam somente neste aparelho.
            </div>

            ${rows || '<div class="mic-empty">Nenhum pedido registrado.</div>'}

            <button
                class="mic-btn"
                data-action="close-dialog"
            >
                Voltar à vitrine
            </button>
        `, "orders");
    }

    // CENTRAL DO VENDEDOR

    function showSeller() {

        showDialog("Central do vendedor", `

            <h3>Crie seu anúncio</h3>

            <div class="mic-notice">
                Formulário demonstrativo. Nenhum anúncio será
                publicado e nenhuma taxa será cobrada nesta etapa.
            </div>

            <form id="micSellerForm" class="mic-form">

                <label class="mic-input-label">
                    Nome do produto

                    <input
                        name="title"
                        maxlength="90"
                        required
                        placeholder="Nome do produto"
                    >
                </label>

                <div class="mic-two">

                    <label class="mic-input-label">
                        Categoria

                        <select name="category" required>
                            ${categories.slice(1).map(category => `
                                <option>${esc(category)}</option>
                            `).join("")}
                        </select>
                    </label>

                    <label class="mic-input-label">
                        Preço (R$)

                        <input
                            name="price"
                            type="number"
                            min="0.01"
                            max="99999"
                            step="0.01"
                            required
                            placeholder="29.90"
                        >
                    </label>

                </div>

                <div class="mic-two">

                    <label class="mic-input-label">
                        Estoque

                        <input
                            name="stock"
                            type="number"
                            min="1"
                            max="9999"
                            value="1"
                            required
                        >
                    </label>

                    <label class="mic-input-label">
                        Prazo de postagem (dias úteis)

                        <input
                            name="deadline"
                            type="number"
                            min="1"
                            max="90"
                            value="3"
                            required
                        >
                    </label>

                </div>

                <label class="mic-input-label">
                    Descrição do produto

                    <textarea
                        name="description"
                        rows="4"
                        maxlength="1200"
                        required
                        placeholder="Descreva seu produto..."
                    ></textarea>
                </label>

                <label class="mic-input-label">
                    Foto do produto

                    <input
                        type="file"
                        id="micSellerPhoto"
                        accept="image/png,image/jpeg,image/webp"
                    >

                    <img
                        id="micSellerPreview"
                        class="mic-photo-preview"
                        alt="Prévia da foto"
                        hidden
                    >

                    <small class="mic-muted">
                        A imagem é apenas uma prévia local.
                    </small>

                </label>

                <fieldset class="mic-fieldset">

                    <legend>Escolha seu plano de publicidade</legend>

                    <div class="mic-two">

                        <label class="mic-option">

                            <input
                                type="radio"
                                name="plan"
                                value="normal"
                                checked
                            >

                            <strong>Publicidade Normal</strong>

                            <span class="mic-plan-price">
                                R$ 10,00
                            </span>

                            <span class="mic-small mic-muted">
                                Taxa única. Exibição no catálogo
                                e resultados de busca.
                            </span>

                        </label>

                        <label class="mic-option">

                            <input
                                type="radio"
                                name="plan"
                                value="x"
                            >

                            <strong>Publicidade X</strong>

                            <span class="mic-plan-price">
                                R$ 15,00
                            </span>

                            <span class="mic-small mic-muted">
                                Taxa única. Maior visibilidade
                                e vitrine em destaque.
                            </span>

                        </label>

                    </div>

                </fieldset>

                <div class="mic-summary">

                    <strong>Comissão de 8% por venda</strong>

                    <p class="mic-small mic-muted">
                        O vendedor administrará o estoque,
                        a entrega, o frete e o atendimento.
                    </p>

                </div>

                <button
                    type="submit"
                    class="mic-btn mic-btn-primary"
                >
                    Salvar rascunho de teste
                </button>

                <button
                    type="button"
                    class="mic-btn"
                    data-action="drafts"
                >
                    Meus rascunhos (${state.drafts.length})
                </button>

            </form>

        `, "seller");
    }

    function saveDraft(data) {
        const name = String(data.get("title") || "").trim();
        const description = String(data.get("description") || "").trim();
        const price = Math.round(Number(data.get("price")) * 100);
        const stock = Number(data.get("stock"));
        const deadline = Number(data.get("deadline"));
        const category = String(data.get("category"));

        const plan =
            data.get("plan") === "x" ? "x" : "normal";

        if (
            !name ||
            !description ||
            !Number.isInteger(price) ||
            price < 1 ||
            !Number.isInteger(stock) ||
            stock < 1 ||
            !Number.isInteger(deadline) ||
            deadline < 1 ||
            !categories.slice(1).includes(category)
        ) {
            notify("Confira as informações do produto.");
            return;
        }

        state.drafts.unshift({
            name,
            description,
            price,
            stock,
            deadline,
            category,
            plan
        });

        state.drafts = state.drafts.slice(0, 30);

        save();
        showDrafts();
    }

    function showDrafts() {

        const rows = state.drafts.map((draft, index) => `

            <div class="mic-draft">

                <div class="mic-summary-row">
                    <strong>${esc(draft.name)}</strong>
                    <strong>${money(draft.price)}</strong>
                </div>

                <p class="mic-small mic-muted">
                    ${esc(draft.category)} · Publicidade
                    ${draft.plan === "x" ? "X (R$ 15)" : "Normal (R$ 10)"}
                </p>

                <p>${esc(draft.description)}</p>

                <p class="mic-small mic-muted">
                    Rascunho local — não publicado
                </p>

                <button
                    class="mic-btn"
                    data-action="delete-draft"
                    data-value="${index}"
                >
                    Excluir rascunho
                </button>

            </div>

        `).join("");

        showDialog("Meus rascunhos", `

            <div class="mic-notice">
                Os rascunhos ainda não são anúncios públicos.
            </div>

            ${rows || '<div class="mic-empty">Nenhum rascunho salvo.</div>'}

            <button
                class="mic-btn mic-btn-primary"
                data-action="seller"
            >
                Criar novo rascunho
            </button>

        `, "drafts");
    }

    // EVENTOS DOS BOTÕES

    function routeClick(event) {
        const button = event.target.closest("button[data-action]");

        if (!button || !root.contains(button)) return;

        const { action, id, value } = button.dataset;

        switch (action) {

            case "category":
                currentCategory = categories.includes(value)
                    ? value
                    : "Todos";

                favoritesOnly = false;
                renderCatalog();
                break;

            case "favorites":
                favoritesOnly = !favoritesOnly;
                currentCategory = "Todos";
                query = "";

                root.querySelector("#micSearch").value = "";

                renderCatalog();

                root.querySelector("#micCatalog")
                    .scrollIntoView({ behavior: "smooth" });
                break;

            case "product":
                productDetail(id);
                break;

            case "toggle-favorite":
                toggleFavorite(id);
                break;

            case "add-cart":
                addCart(id);
                break;

            case "cart":
                showCart();
                break;

            case "plus":
            case "minus":
            case "remove":
                changeQty(id, action);
                break;

            case "checkout":
                showCheckout();
                break;

            case "orders":
                showOrders();
                break;

            case "seller":
                showSeller();
                break;

            case "drafts":
                showDrafts();
                break;

            case "delete-draft": {
                const index = Number(value);

                if (
                    Number.isInteger(index) &&
                    index >= 0 &&
                    index < state.drafts.length
                ) {
                    state.drafts.splice(index, 1);
                    save();
                    showDrafts();
                }

                break;
            }

            case "close-dialog":
                closeDialog();
                break;

            case "browse":
                root.querySelector("#micCatalog")
                    .scrollIntoView({ behavior: "smooth" });
                break;
        }
    }

    // ENVIO DOS FORMULÁRIOS

    function routeSubmit(event) {
        const form = event.target;

        if (![
            "micReviewForm",
            "micCheckoutForm",
            "micSellerForm"
        ].includes(form.id)) {
            return;
        }

        event.preventDefault();

        const data = new FormData(form);

        if (form.id === "micReviewForm") {

            const id = form.dataset.id;

            const text = String(data.get("comment") || "")
                .trim()
                .slice(0, 300);

            const rating = Number(data.get("rating"));

            if (
                !byId.has(id) ||
                !text ||
                !Number.isInteger(rating) ||
                rating < 1 ||
                rating > 5
            ) {
                return;
            }

            state.reviews[id] = [
                ...(state.reviews[id] || []),
                { text, rating }
            ].slice(-20);

            save();
            renderCatalog();
            productDetail(id);

        } else if (form.id === "micCheckoutForm") {

            createOrder(data);

        } else if (form.id === "micSellerForm") {

            saveDraft(data);
        }
    }

    // INICIALIZAÇÃO

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, {
            once: true
        });
    } else {
        init();
    }

})();

// FIM DO MARKETPLACE
