/* Camila TV+ | Integração com os controles do aplicativo nativo */
(() => {
    "use strict";

    function init() {
        const bridge = window.mobileBridge;
        const native = Boolean(
            bridge && bridge.platform && bridge.platform !== "web"
        );

        document.body.classList.toggle("camilatv-native", native);

        // Ajusta a altura do cabeçalho.
        const header = document.querySelector(".navbar");

        const measureHeader = () => {
            if (header) {
                document.documentElement.style.setProperty(
                    "--app-header-height",
                    Math.ceil(header.getBoundingClientRect().height) + "px"
                );
            }
        };

        measureHeader();

        window.addEventListener("resize", measureHeader, {
            passive: true
        });

        if (header && typeof ResizeObserver === "function") {
            new ResizeObserver(measureHeader).observe(header);
        }

        // Controla as opções de pagamento VIP.
        const purchasesAllowed = () =>
            !native || bridge?.canPurchase?.() === true;

        if (!purchasesAllowed()) {
            document.querySelectorAll("[data-purchase]").forEach(el => {
                el.hidden = true;
            });

            const notice = document.getElementById("storeVipNotice");

            if (notice) {
                notice.hidden = false;
            }
        }

        // Abre links externos.
        document.addEventListener("click", async event => {
            if (event.defaultPrevented || !native) return;

            const link = event.target.closest?.(
                'a[target="_blank"][href^="https://"]'
            );

            if (!link || typeof bridge?.openExternal !== "function") return;

            event.preventDefault();

            if (
                link.hasAttribute("data-purchase") &&
                !purchasesAllowed()
            ) return;

            try {
                await bridge.openExternal(link.href);
            } catch (error) {
                alert("Não foi possível abrir este link.");
            }
        });

        // Controle dos modais.
        const closers = {
            adminModal: "fecharAdminModal",
            videoModal: "fecharVideo",
            liveModal: "fecharLive",
            authModal: "fecharAuthModal",
            profileModal: "fecharProfileModal",
            vipModal: "fecharVipModal",
            chatModal: "fecharChatModal",
            artigoModal: "fecharArtigoModal"
        };

        const isVisible = el => {
            if (!el || el.hidden) return false;

            const style = getComputedStyle(el);

            return (
                style.display !== "none" &&
                style.visibility !== "hidden" &&
                el.getClientRects().length > 0
            );
        };

        // Botão Voltar do Android.
        function goBack() {
            const updateDialog = document.getElementById("appUpdateDialog");
            if (updateDialog?.open) {
                if (typeof updateDialog.close === "function") updateDialog.close();
                else updateDialog.remove();
                return true;
            }

            if (
                document.getElementById("micDialog")?.open &&
                window.camilatvMarketplaceBack?.()
            ) return true;

            const all = Array.from(
                document.querySelectorAll(".modal")
            );

            const active = all.filter(isVisible).sort((a, b) =>
                (Number(getComputedStyle(b).zIndex) || 0) -
                (Number(getComputedStyle(a).zIndex) || 0) ||
                all.indexOf(b) - all.indexOf(a)
            )[0];

            if (active) {
                const close = window[closers[active.id]];

                if (typeof close === "function") {
                    close();
                } else {
                    active.style.display = "none";
                }

                return true;
            }

            // Made in Camilliezers.
            if (window.camilatvMarketplaceBack?.()) {
                return true;
            }

            // Fecha a pesquisa.
            const search = document.getElementById("mobileSearchBar");

            if (isVisible(search)) {
                document.getElementById("mobileSearchClose")?.click();
                return true;
            }

            // Retorna do Flashback para o início.
            if (isVisible(document.getElementById("historiaSection"))) {
                window.voltarParaHome?.(
                    document.querySelector(".categories .cat-btn")
                );

                return true;
            }

            // Retorna ao topo.
            if (window.scrollY > 50) {
                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });

                return true;
            }

            return false;
        }

        window.camilatvBack = goBack;

        if (native && typeof bridge?.onBack === "function") {
            Promise.resolve(
                bridge.onBack(() => {
                    if (!goBack()) bridge.close?.();
                })
            ).catch(error =>
                console.warn("Controle Voltar indisponível:", error)
            );
        }

        // Imagem alternativa para a logo.
        document.addEventListener("error", event => {
            const img = event.target;

            if (
                img?.tagName === "IMG" &&
                img.classList.contains("logo-img") &&
                !img.dataset.fallback &&
                !img.src.endsWith("/brand-icon.png")
            ) {
                img.dataset.fallback = "1";
                img.src = "brand-icon.png";
            }
        }, true);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init, {
            once: true
        });
    } else {
        init();
    }
})();
