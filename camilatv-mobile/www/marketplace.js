/*
 * Made in Camilliezers — interface integrada à aba do Camila TV+.
 * Etapa 1: catálogo demonstrativo, favoritos, carrinho, avaliações locais,
 * simulação de pedido e rascunhos de vendedor. Nenhuma cobrança é realizada.
 */
(() => {
  "use strict";
  const VERSION = "1";
  const KEY = "camilatv.marketplace.demo." + VERSION;
  const categories = ["Todos", "Roupas", "Acessórios", "Colecionáveis", "Personalizados", "Papelaria"];
  const products = [
    {id:"camiseta",name:"Camiseta Blue Heart",category:"Roupas",price:6990,seller:"Studio Blue",rating:4.9,count:18,photo:0,featured:true,desc:"Camiseta de algodão com ilustração original de coração azul. Produto ilustrativo.",review:"Adorei a combinação de cores!"},
    {id:"pulseiras",name:"Kit de pulseiras Friendship",category:"Acessórios",price:2490,seller:"Beads & Beats",rating:4.9,count:26,photo:1,featured:true,desc:"Conjunto artesanal de pulseiras em tons de azul, lilás e rosa. Produto ilustrativo.",review:"Pulseiras lindas, delicadas e coloridas."},
    {id:"cards",name:"Coleção de cards Music Memories",category:"Colecionáveis",price:2990,seller:"Studio Blue",rating:4.8,count:12,photo:2,featured:false,desc:"Conjunto de seis cartões com artes musicais originais. Produto ilustrativo.",review:"As artes têm cores muito bonitas."},
    {id:"ecobag",name:"Ecobag Blue Love",category:"Personalizados",price:4490,seller:"Ateliê Aurora",rating:4.9,count:21,photo:3,featured:true,desc:"Bolsa de tecido para o dia a dia, com estampa minimalista original. Produto ilustrativo.",review:"Adorei o tamanho e a estampa."},
    {id:"caneca",name:"Caneca Night Star",category:"Personalizados",price:3890,seller:"Ateliê Aurora",rating:4.7,count:9,photo:4,featured:false,desc:"Caneca de cerâmica azul-marinho com pequenas estrelas brancas. Produto ilustrativo.",review:"Muito bonita para presentear."},
    {id:"adesivos",name:"Adesivos Pop Dreams",category:"Papelaria",price:1690,seller:"Beads & Beats",rating:4.8,count:15,photo:5,featured:false,desc:"Kit de adesivos holográficos com corações, estrelas e formas musicais. Produto ilustrativo.",review:"Ótimos para decorar meu caderno."}
  ];
  const byId = new Map(products.map(p => [p.id,p]));
  const money = cents => new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"}).format(cents/100);
  const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const normalize = value => String(value).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const defaultState = () => ({favorites:[],cart:{},reviews:{},drafts:[],orders:[]});
  function readState() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!raw || typeof raw !== "object") return defaultState();
      const state = defaultState();
      if (Array.isArray(raw.favorites)) state.favorites = [...new Set(raw.favorites.filter(id=>byId.has(id)))];
      for (const [id,qty] of Object.entries(raw.cart || {})) if (byId.has(id)&&Number.isInteger(qty)&&qty>0) state.cart[id]=Math.min(99,qty);
      for (const [id,reviews] of Object.entries(raw.reviews || {})) if (byId.has(id)&&Array.isArray(reviews)) state.reviews[id]=reviews.filter(r=>r&&typeof r.text==="string"&&Number.isInteger(r.rating)&&r.rating>=1&&r.rating<=5).slice(-20);
      if(Array.isArray(raw.drafts)) state.drafts=raw.drafts.filter(d=>d&&typeof d.name==="string"&&Number.isFinite(d.price)&&["normal","x"].includes(d.plan)).slice(-30);
      if(Array.isArray(raw.orders)) state.orders=raw.orders.filter(o=>o&&typeof o.id==="string"&&Number.isFinite(o.total)&&Array.isArray(o.items)).slice(-20);
      return state;
    } catch { return defaultState(); }
  }
  let state=readState(), root, nav, tab, dialog, mode="", previousActive=[], suspended=[], navObserver, toastTimer;
  let currentCategory="Todos", query="", sorting="featured", favoritesOnly=false, activeProduct=null;
  let checkoutMethod="pix";
  let previewURL=null;
  function save() {
    try { localStorage.setItem(KEY,JSON.stringify(state)); }
    catch { notify("Armazenamento indisponível. As alterações ficam apenas nesta sessão."); }
  }
  const cartQty = () => Object.values(state.cart).reduce((sum,n)=>sum+n,0);
  const cartTotal = () => Object.entries(state.cart).reduce((sum,[id,qty])=>sum+(byId.get(id)?.price||0)*qty,0);
  const favorite = id => state.favorites.includes(id);

  function init() {
    if (document.getElementById("mic-marketplace")) return;
    nav=document.querySelector("nav.categories") || document.querySelector(".categories");
    if (!nav) { console.warn("Made in Camilliezers: menu .categories não encontrado."); return; }
    // O botão da aba é definido no index.html, assim como as outras abas.
    tab=document.getElementById("micNavButton");
    if (!tab || !nav.contains(tab)) {
      console.warn("Made in Camilliezers: coloque o botão #micNavButton dentro de .categories no index.html.");
      return;
    }
    tab.type="button";
    tab.classList.add("cat-btn");
    tab.setAttribute("aria-label","Made in Camilliezers");
    tab.setAttribute("aria-controls","mic-marketplace");
    tab.setAttribute("aria-pressed","false");
    nav.classList.add("mic-categories");

    root=document.createElement("section");
    root.id="mic-marketplace"; root.hidden=true; root.setAttribute("aria-label","Made in Camilliezers");
    root.innerHTML=`
      <div class="mic-wrap">
        <div class="mic-toolbar">
          <div class="mic-wordmark"><span class="mic-mark" aria-hidden="true">M</span><div><div class="mic-brand-name">Made in Camilliezers</div><div class="mic-muted mic-small">Marketplace Camila TV+</div></div></div>
          <label class="mic-search"><span aria-hidden="true">⌕</span><input id="micSearch" type="search" placeholder="Buscar produtos ou lojas..." aria-label="Buscar produtos ou lojas"></label>
          <div class="mic-toolbar-actions">
            <button class="mic-btn" data-action="favorites" aria-pressed="false">♡ Favoritos <span id="micFavCount" class="mic-count">0</span></button>
            <button class="mic-btn" data-action="cart">Carrinho <span id="micCartCount" class="mic-count">0</span></button>
            <button class="mic-btn" data-action="orders">Pedidos</button>
            <button class="mic-btn mic-btn-primary" data-action="seller">Anunciar</button>
          </div>
        </div>
        <div class="mic-hero" id="micHero">
          <div class="mic-hero-copy">
            <h1>Feito por fãs.<br>Para fãs.</h1>
            <p>Descubra criações, acessórios e colecionáveis produzidos pela nossa comunidade. Apoie quem cria e encontre algo com a sua cara.</p>
            <button class="mic-btn mic-btn-primary" data-action="browse">Explorar produtos</button>
            <p class="mic-preview-note">Catálogo ilustrativo · pagamentos ainda indisponíveis.</p>
          </div>
          <div class="mic-hero-visual" role="img" aria-label="Foto ilustrativa de pulseiras artesanais"><div class="mic-hero-img"></div></div>
        </div>
        <div id="micCategories" class="mic-category-bar" aria-label="Categorias de produtos"></div>
        <section id="micFeatured" class="mic-featured" aria-labelledby="micFeaturedTitle">
          <div class="mic-section-head"><div><h2 id="micFeaturedTitle">Vitrine em destaque</h2><p>Produtos do plano Publicidade X</p></div></div>
          <div id="micFeaturedGrid" class="mic-featured-grid"></div>
        </section>
        <section id="micCatalog" aria-labelledby="micCatalogTitle">
          <div class="mic-section-head">
            <div><h2 id="micCatalogTitle">Todos os produtos</h2><p id="micResults" aria-live="polite"></p></div>
            <select id="micSort" class="mic-sort" aria-label="Ordenar produtos">
              <option value="featured">Destaques primeiro</option><option value="price-asc">Menor preço</option><option value="price-desc">Maior preço</option><option value="rating">Melhor avaliação</option>
            </select>
          </div>
          <div class="mic-grid" id="micCatalogGrid"></div>
        </section>
        <footer class="mic-footer"><div><strong>Vende criações para fãs?</strong><p class="mic-small mic-muted">Anúncio a partir de R$ 10,00 + 8% por venda.</p></div><button class="mic-btn mic-btn-primary" data-action="seller">Criar meu anúncio</button></footer>
      </div>
      <dialog class="mic-dialog" id="micDialog" aria-labelledby="micDialogTitle"><div class="mic-dialog-head"><h2 id="micDialogTitle"></h2><button type="button" class="mic-close" data-action="close-dialog" aria-label="Fechar">×</button></div><div id="micDialogBody" class="mic-dialog-body"></div></dialog>
      <div class="mic-toast" id="micToast" role="status" aria-live="polite" hidden></div>`;
    document.body.appendChild(root);
    dialog=root.querySelector("#micDialog");
    root.querySelector("#micCategories").innerHTML=categories.map(c=>`<button type="button" class="mic-chip" data-action="category" data-value="${esc(c)}" aria-pressed="${c==="Todos"}">${esc(c)}</button>`).join("");
    if (!tab.hasAttribute("onclick")) tab.addEventListener("click",openMarketplace);
    // O clique nas abas originais restaura a tela antes do código do site.
    nav.addEventListener("click",event=>{
      const clicked=event.target.closest(".cat-btn");
      if (clicked && clicked!==tab && !root.hidden) closeMarketplace();
    },true);
    root.addEventListener("click",routeClick);
    root.addEventListener("submit",routeSubmit);
    root.addEventListener("change",event=>{
      if(event.target.id!=="micSellerPhoto")return;
      clearPreview();
      const photo=event.target.files?.[0], img=root.querySelector("#micSellerPreview");
      if(photo && img && ["image/png","image/jpeg","image/webp"].includes(photo.type)){
        previewURL=URL.createObjectURL(photo);
        img.src=previewURL;img.hidden=false;
      }
    });
    root.querySelector("#micSearch").addEventListener("input",e=>{query=e.target.value;renderCatalog()});
    root.querySelector("#micSort").addEventListener("change",e=>{sorting=e.target.value;renderCatalog()});
    dialog.addEventListener("click",e=>{if(e.target===dialog) closeDialog()});
    dialog.addEventListener("close",()=>{clearPreview();mode=""; activeProduct=null;});
    window.addEventListener("resize",measureNav,{passive:true});
    if (typeof ResizeObserver==="function") {
      navObserver=new ResizeObserver(measureNav);
      const header=nav.closest(".navbar")||nav.closest("header");
      if(header) navObserver.observe(header);
    }
    window.abrirMadeInCamilliezers=openMarketplace;
    window.fecharMadeInCamilliezers=closeMarketplace;
    window.camilatvMarketplaceBack=()=>{
      if(!root||root.hidden)return false;
      if(dialog?.open){closeDialog();return true;}
      closeMarketplace();
      window.voltarParaHome?.(document.querySelector(".categories .cat-btn"));
      return true;
    };
    renderCatalog();
  }

  function measureNav() {
    if(!root||!nav)return;
    const header=nav.closest(".navbar")||nav.closest("header");
    const fixed=header && getComputedStyle(header).position==="fixed";
    root.style.setProperty("--mic-nav-height",fixed?Math.ceil(header.getBoundingClientRect().bottom)+"px":"0px");
  }
  function openMarketplace() {
    if(!root || !root.hidden) return;
    previousActive=[...nav.querySelectorAll(".cat-btn.active")].filter(el=>el!==tab);
    document.getElementById("mobileSearchBar")?.classList.add("hidden");
    favoritesOnly=false;
    currentCategory="Todos";
    query="";
    root.querySelector("#micSearch").value="";
    nav.querySelectorAll(".cat-btn").forEach(b=>b.classList.remove("active"));
    tab.classList.add("active");tab.setAttribute("aria-pressed","true");
    const header=nav.closest("header")||nav.closest(".navbar");
    suspended=[...document.body.children].filter(el=>el!==root&&el!==header&&!el.contains(nav)&&!el.matches("script,style,link,dialog,.modal,[role='dialog'],header"));
    suspended.forEach(el=>el.setAttribute("data-mic-suspended","true"));
    document.body.classList.add("mic-market-active");
    root.hidden=false; measureNav(); renderCatalog(); window.scrollTo(0,0);
  }
  function closeMarketplace() {
    if(!root||root.hidden)return;
    closeDialog();
    suspended.forEach(el=>el.removeAttribute("data-mic-suspended")); suspended=[];
    root.hidden=true; document.body.classList.remove("mic-market-active");
    tab.classList.remove("active"); tab.setAttribute("aria-pressed","false");
    previousActive.forEach(b=>b.classList.add("active"));
  }
  function notify(text) {
    if(!root)return;
    const toast=root.querySelector("#micToast");
    toast.textContent=text;toast.hidden=false;
    clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.hidden=true},3200);
  }
  function counts(){
    root.querySelector("#micFavCount").textContent=state.favorites.length;
    root.querySelector("#micCartCount").textContent=cartQty();
    root.querySelector('[data-action="favorites"]').setAttribute("aria-pressed",String(favoritesOnly));
  }
  function image(p,button=true){
    if(button)return `<button type="button" class="mic-product-photo mic-photo-${p.photo}" data-action="product" data-id="${p.id}" aria-label="Ver ${esc(p.name)}"></button>`;
    return `<div class="mic-product-photo mic-photo-${p.photo}" role="img" aria-label="Foto ilustrativa de ${esc(p.name)}"></div>`;
  }
  function freshRating(p) {
    const mine=state.reviews[p.id]||[];
    return {rating:((p.rating*p.count+mine.reduce((n,r)=>n+r.rating,0))/(p.count+mine.length)).toFixed(1).replace(".",","),count:p.count+mine.length};
  }
  function card(p){
    const score=freshRating(p);
    return `<article class="mic-card">
      <div class="mic-photo-wrap">${image(p)}${p.featured?'<span class="mic-promo">PUBLICIDADE X</span>':""}
        <button type="button" class="mic-heart" data-action="toggle-favorite" data-id="${p.id}" aria-label="Favoritar ${esc(p.name)}" aria-pressed="${favorite(p.id)}">${favorite(p.id)?"♥":"♡"}</button></div>
      <div class="mic-card-body">
        <span class="mic-small mic-muted">${esc(p.category)} · ${esc(p.seller)} · Exemplo</span>
        <button type="button" class="mic-card-title" data-action="product" data-id="${p.id}">${esc(p.name)}</button>
        <div class="mic-rating">★ ${score.rating} <span class="mic-muted">(${score.count})</span></div>
        <div class="mic-price">${money(p.price)}</div>
        <button type="button" class="mic-btn mic-btn-primary" data-action="add-cart" data-id="${p.id}">Adicionar ao carrinho</button>
      </div></article>`;
  }
  function renderCatalog(){
    const needle=normalize(query.trim());
    const list=products.filter(p=>(currentCategory==="Todos"||p.category===currentCategory)&&(!needle||normalize(p.name+" "+p.category+" "+p.seller).includes(needle))&&(!favoritesOnly||favorite(p.id)));
    list.sort((a,b)=>sorting==="price-asc"?a.price-b.price:sorting==="price-desc"?b.price-a.price:sorting==="rating"?Number(freshRating(b).rating.replace(",","."))-Number(freshRating(a).rating.replace(",",".")):Number(b.featured)-Number(a.featured));
    const showFeatured=!needle&&currentCategory==="Todos"&&!favoritesOnly;
    root.querySelector("#micFeatured").hidden=!showFeatured;
    root.querySelector("#micFeaturedGrid").innerHTML=showFeatured?products.filter(p=>p.featured).map(card).join(""):"";
    root.querySelector("#micCatalogGrid").innerHTML=list.length?list.map(card).join(""):'<div class="mic-empty">Nenhum produto encontrado. Experimente outra busca ou categoria.</div>';
    root.querySelector("#micCatalogTitle").textContent=favoritesOnly?"Meus favoritos":currentCategory==="Todos"?"Todos os produtos":currentCategory;
    root.querySelector("#micResults").textContent=list.length===1?"1 produto":list.length+" produtos";
    root.querySelectorAll("#micCategories button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.value===currentCategory)));
    counts();
  }
  function clearPreview(){
    if(previewURL){URL.revokeObjectURL(previewURL);previewURL=null;}
    const img=root?.querySelector("#micSellerPreview");
    if(img){img.removeAttribute("src");img.hidden=true;}
  }
  function showDialog(title,html,newMode){
    clearPreview();
    mode=newMode;
    root.querySelector("#micDialogTitle").textContent=title;
    root.querySelector("#micDialogBody").innerHTML=html;
    dialog.scrollTop=0;
    if(!dialog.open){if(typeof dialog.showModal==="function")dialog.showModal();else dialog.setAttribute("open","");}
  }
  function closeDialog(){
    clearPreview();
    if(dialog?.open){if(typeof dialog.close==="function")dialog.close();else dialog.removeAttribute("open");}
    mode="";activeProduct=null;
  }
  function productDetail(id){
    const p=byId.get(id);if(!p)return;
    activeProduct=id;
    const score=freshRating(p), reviews=state.reviews[id]||[];
    showDialog(p.name,`
      <div class="mic-detail">${image(p,false)}
        <div class="mic-detail-data"><div class="mic-muted mic-small">${esc(p.category)} · Loja ${esc(p.seller)}</div>
          <h3>${esc(p.name)}</h3><div class="mic-rating">★ ${score.rating} <span class="mic-muted">(${score.count} avaliações ilustrativas/locais)</span></div>
          <div class="mic-price">${money(p.price)}</div><p class="mic-muted">${esc(p.desc)}</p>
          <p class="mic-small mic-muted">Frete e prazo serão configurados pelo vendedor quando o marketplace for conectado.</p>
          <button class="mic-btn mic-btn-primary" data-action="add-cart" data-id="${id}">${state.cart[id]?"Adicionar mais um · "+state.cart[id]+" no carrinho":"Adicionar ao carrinho"}</button>
          <button class="mic-btn" data-action="toggle-favorite" data-id="${id}" aria-pressed="${favorite(id)}">${favorite(id)?"♥ Remover dos favoritos":"♡ Salvar nos favoritos"}</button>
        </div></div><hr class="mic-rule">
      <h3>Avaliações e comentários</h3>
      <div class="mic-review"><strong>★ 5/5</strong> <span class="mic-muted mic-small">· Exemplo fictício</span><p>${esc(p.review)}</p></div>
      ${reviews.map(r=>`<div class="mic-review"><strong>★ ${r.rating}/5</strong> <span class="mic-muted mic-small">· Avaliação de teste neste aparelho</span><p>${esc(r.text)}</p></div>`).join("")}
      <form id="micReviewForm" class="mic-form" data-id="${id}">
        <label class="mic-input-label">Avaliação de teste <select name="rating" required><option value="5">5 — Excelente</option><option value="4">4 — Muito bom</option><option value="3">3 — Bom</option><option value="2">2 — Regular</option><option value="1">1 — Ruim</option></select></label>
        <label class="mic-input-label">Comentário <textarea name="comment" rows="3" maxlength="300" required placeholder="Escreva uma avaliação de teste"></textarea></label>
        <button class="mic-btn" type="submit">Salvar avaliação de teste</button>
      </form>`,"product");
  }
  function addCart(id){
    if(!byId.has(id))return;
    state.cart[id]=Math.min(99,(state.cart[id]||0)+1);save();counts();notify("Produto adicionado ao carrinho.");
    if(mode==="cart")showCart();
    else if(mode==="product")productDetail(id);
  }
  function toggleFavorite(id){
    if(!byId.has(id))return;
    state.favorites=favorite(id)?state.favorites.filter(v=>v!==id):[...state.favorites,id];
    save();renderCatalog();
    if(mode==="product"&&activeProduct)productDetail(activeProduct);
    notify(favorite(id)?"Produto salvo nos favoritos.":"Produto removido dos favoritos.");
  }
  function showCart(){
    const entries=Object.entries(state.cart).filter(([id])=>byId.has(id));
    if(!entries.length){showDialog("Seu carrinho",'<div class="mic-empty">Seu carrinho de demonstração está vazio.</div><button class="mic-btn mic-btn-primary" data-action="close-dialog">Continuar explorando</button>',"cart");return;}
    showDialog("Seu carrinho",`
      <div class="mic-list">${entries.map(([id,n])=>{const p=byId.get(id);return `<div class="mic-list-row">${image(p,false)}<div><h3>${esc(p.name)}</h3><span class="mic-muted mic-small">${esc(p.seller)} · ${money(p.price)} un.</span><br><strong>${money(p.price*n)}</strong></div><div class="mic-qty"><button data-action="minus" data-id="${id}" aria-label="Diminuir quantidade de ${esc(p.name)}">−</button><span>${n}</span><button data-action="plus" data-id="${id}" aria-label="Aumentar quantidade de ${esc(p.name)}">+</button><button data-action="remove" data-id="${id}" aria-label="Remover ${esc(p.name)}">×</button></div></div>`}).join("")}</div>
      <div class="mic-summary"><div class="mic-summary-row"><span>Subtotal dos produtos</span><strong>${money(cartTotal())}</strong></div><p class="mic-muted mic-small">Frete calculado futuramente pelo vendedor.</p></div>
      <button class="mic-btn mic-btn-primary" data-action="checkout">Ir para o checkout de teste</button>
      <button class="mic-btn" data-action="close-dialog">Continuar comprando</button>`,"cart");
  }
  function changeQty(id,action){
    if(!byId.has(id))return;
    if(action==="remove")delete state.cart[id];
    else{const n=Math.min(99,(state.cart[id]||0)+(action==="plus"?1:-1));if(n<=0)delete state.cart[id];else state.cart[id]=n;}
    save();counts();showCart();
  }
  function showCheckout(){
    if(!cartQty()){showCart();return;}
    const sellers=new Set(Object.keys(state.cart).map(id=>byId.get(id).seller));
    showDialog("Checkout de demonstração",`
      <div class="mic-notice">Nenhum pagamento real é processado. Não informe endereço ou dados de cartão nesta etapa.</div>
      <div class="mic-summary"><div class="mic-summary-row"><span>${cartQty()} item(ns) · ${sellers.size} loja(s)</span><strong>${money(cartTotal())}</strong></div><p class="mic-small mic-muted">Frete não incluído nesta simulação. Pedidos reais serão separados por vendedor.</p></div>
      <form id="micCheckoutForm" class="mic-form"><fieldset class="mic-fieldset"><legend>Forma de pagamento ilustrativa</legend><div class="mic-two">
        <label class="mic-option"><input type="radio" name="payment" value="pix" ${checkoutMethod==="pix"?"checked":""}> <strong>Pix</strong><span class="mic-muted mic-small">Simulação de pagamento instantâneo</span></label>
        <label class="mic-option"><input type="radio" name="payment" value="cartao" ${checkoutMethod==="cartao"?"checked":""}> <strong>Cartão</strong><span class="mic-muted mic-small">Simulação sem dados bancários</span></label>
      </div></fieldset><button type="submit" class="mic-btn mic-btn-primary">Criar pedido de teste</button><button type="button" class="mic-btn" data-action="cart">Voltar ao carrinho</button></form>`,"checkout");
  }
  function createOrder(form){
    if(!cartQty())return;
    checkoutMethod=form.get("payment")==="cartao"?"cartao":"pix";
    const id="DEMO-"+Date.now().toString(36).toUpperCase();
    state.orders.unshift({id,total:cartTotal(),items:Object.entries(state.cart).map(([id,qty])=>({id,qty})),method:checkoutMethod,date:new Date().toISOString()});
    state.orders=state.orders.slice(0,20);state.cart={};save();counts();
    showDialog("Pedido de teste criado",`<div class="mic-notice">✔ Simulação concluída. Não houve pagamento, envio ou venda real.</div><div class="mic-summary"><strong>${id}</strong><p>Pedido de demonstração registrado neste aparelho.</p></div><button class="mic-btn mic-btn-primary" data-action="orders">Ver meus pedidos</button>`,"order");
  }
  function showOrders(){
    const rows=state.orders.map(o=>`<div class="mic-draft"><div class="mic-summary-row"><strong>${esc(o.id)}</strong><strong>${money(o.total)}</strong></div><p class="mic-muted mic-small">Somente demonstração · sem cobrança</p><p>${o.items.filter(i=>byId.has(i.id)).map(i=>esc(byId.get(i.id).name)+" × "+esc(i.qty)).join(" · ")}</p><p class="mic-small mic-muted">Forma de pagamento simulada: ${o.method==="cartao"?"Cartão":"Pix"}</p></div>`).join("");
    showDialog("Meus pedidos",`<div class="mic-notice">Pedidos de teste ficam apenas neste navegador ou aparelho.</div>${rows||'<div class="mic-empty">Você ainda não criou nenhum pedido de teste.</div>'}<button class="mic-btn" data-action="close-dialog">Voltar à vitrine</button>`,"orders");
  }
  function showSeller(){
    showDialog("Central do vendedor",`
      <div><h3>Crie seu anúncio</h3><p class="mic-muted mic-small">Preencha um rascunho de teste. Os anúncios reais terão pagamento da taxa única, moderação e comissão de 8% por venda.</p></div>
      <div class="mic-notice">Nesta etapa, não será cobrada nenhuma taxa e nenhum produto será publicado.</div>
      <form id="micSellerForm" class="mic-form">
        <label class="mic-input-label">Nome do produto <input name="title" maxlength="90" required placeholder="Ex.: pulseira artesanal"></label>
        <div class="mic-two">
          <label class="mic-input-label">Categoria <select name="category" required>${categories.slice(1).map(c=>`<option>${esc(c)}</option>`).join("")}</select></label>
          <label class="mic-input-label">Preço (R$) <input name="price" type="number" min="0.01" max="99999" step="0.01" required placeholder="29.90"></label>
        </div>
        <div class="mic-two">
          <label class="mic-input-label">Estoque disponível <input name="stock" type="number" min="1" max="9999" step="1" value="1" required></label>
          <label class="mic-input-label">Prazo de postagem (dias úteis) <input name="deadline" type="number" min="1" max="90" step="1" value="3" required></label>
        </div>
        <label class="mic-input-label">Descrição <textarea name="description" rows="3" maxlength="1200" required placeholder="Descreva materiais, medidas e características"></textarea></label>
        <label class="mic-input-label">Foto do produto (prévia local) <input id="micSellerPhoto" type="file" accept="image/png,image/jpeg,image/webp"><img id="micSellerPreview" class="mic-photo-preview" alt="Prévia da foto selecionada" hidden><small class="mic-muted">A foto não será enviada nem salva nesta demonstração.</small></label>
        <fieldset class="mic-fieldset"><legend>Escolha a publicidade</legend><div class="mic-two">
          <label class="mic-option"><input type="radio" name="plan" value="normal" checked><strong>Publicidade Normal</strong><span class="mic-plan-price">R$ 10,00</span><span class="mic-small mic-muted">Taxa única por anúncio. Catálogo e buscas.</span></label>
          <label class="mic-option"><input type="radio" name="plan" value="x"><strong>Publicidade X</strong><span class="mic-plan-price">R$ 15,00</span><span class="mic-small mic-muted">Taxa única por anúncio. Vitrine em destaque e maior visibilidade.</span></label>
        </div></fieldset>
        <div class="mic-summary"><strong>Comissão de 8% por venda</strong><p class="mic-small mic-muted">O vendedor administrará estoque, frete, postagem e atendimento. A integração real de pagamentos virá depois.</p></div>
        <button type="submit" class="mic-btn mic-btn-primary">Salvar rascunho de teste</button>
        <button type="button" class="mic-btn" data-action="drafts">Ver meus rascunhos (${state.drafts.length})</button>
      </form>`,"seller");
  }
  function saveDraft(data){
    const name=String(data.get("title")||"").trim(),description=String(data.get("description")||"").trim(),price=Math.round(Number(data.get("price"))*100),stock=Number(data.get("stock")),deadline=Number(data.get("deadline")),category=String(data.get("category")),plan=data.get("plan")==="x"?"x":"normal";
    if(!name||!description||!Number.isInteger(price)||price<1||!Number.isInteger(stock)||stock<1||!Number.isInteger(deadline)||deadline<1||!categories.slice(1).includes(category)){notify("Confira as informações do produto.");return;}
    state.drafts.unshift({name,description,price,stock,deadline,category,plan});state.drafts=state.drafts.slice(0,30);save();showDrafts();
  }
  function showDrafts(){
    const rows=state.drafts.map((d,i)=>`<div class="mic-draft"><div class="mic-summary-row"><strong>${esc(d.name)}</strong><strong>${money(d.price)}</strong></div><p class="mic-small mic-muted">${esc(d.category)} · Publicidade ${d.plan==="x"?"X (R$ 15)":"Normal (R$ 10)"}</p><p>${esc(d.description||"")}</p><p class="mic-small mic-muted">Rascunho local · não publicado</p><button class="mic-btn" data-action="delete-draft" data-value="${i}">Excluir rascunho</button></div>`).join("");
    showDialog("Meus rascunhos",`<div class="mic-notice">Rascunhos não são anúncios públicos e não geram cobrança.</div>${rows||'<div class="mic-empty">Nenhum rascunho salvo.</div>'}<button class="mic-btn mic-btn-primary" data-action="seller">Criar novo rascunho</button>`,"drafts");
  }
  function routeClick(event){
    const button=event.target.closest("button[data-action]");if(!button||!root.contains(button))return;
    const {action,id,value}=button.dataset;
    switch(action){
      case "category": currentCategory=categories.includes(value)?value:"Todos";favoritesOnly=false;renderCatalog();break;
      case "favorites": favoritesOnly=!favoritesOnly;currentCategory="Todos";query="";root.querySelector("#micSearch").value="";renderCatalog();root.querySelector("#micCatalog").scrollIntoView({behavior:"smooth"});break;
      case "cart":showCart();break;
      case "product":productDetail(id);break;
      case "add-cart":addCart(id);break;
      case "toggle-favorite":toggleFavorite(id);break;
      case "plus":case "minus":case "remove":changeQty(id,action);break;
      case "seller":showSeller();break;
      case "drafts":showDrafts();break;
      case "delete-draft":{const i=Number(value);if(Number.isInteger(i)&&i>=0&&i<state.drafts.length){state.drafts.splice(i,1);save();showDrafts()}break;}
      case "checkout":showCheckout();break;
      case "orders":showOrders();break;
      case "close-dialog":closeDialog();break;
      case "browse":root.querySelector("#micCatalog").scrollIntoView({behavior:"smooth"});break;
    }
  }
  function routeSubmit(event){
    const form=event.target;if(!["micReviewForm","micCheckoutForm","micSellerForm"].includes(form.id))return;
    event.preventDefault();const data=new FormData(form);
    if(form.id==="micReviewForm"){
      const id=form.dataset.id,text=String(data.get("comment")||"").trim().slice(0,300),rating=Number(data.get("rating"));
      if(!byId.has(id)||!text||!Number.isInteger(rating)||rating<1||rating>5)return;
      state.reviews[id]=[...(state.reviews[id]||[]),{text,rating}].slice(-20);save();renderCatalog();productDetail(id);
    }
    else if(form.id==="micCheckoutForm")createOrder(data);
    else if(form.id==="micSellerForm")saveDraft(data);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
