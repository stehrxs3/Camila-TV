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
