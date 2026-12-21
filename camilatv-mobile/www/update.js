(async function verificarAtualizacao() {
    const versaoAtual = Number(window.CAMILA_APP_VERSION);

    const apiURL = "https://api.github.com/repos/stehrxs3/Camila-TV/releases/latest";

    const downloadURL = "https://github.com/stehrxs3/Camila-TV/releases/latest/download/Camila-TV-Plus.apk";

    try {
        if (!Number.isSafeInteger(versaoAtual)) return;

        const resposta = await fetch(apiURL, {
            cache: "no-store"
        });

        if (!resposta.ok) return;

        const release = await resposta.json();

        const tag = /^android-v1\.0\.(\d+)$/.exec(
            release.tag_name || ""
        );

        if (!tag) return;

        const novaVersao = Number(tag[1]);

        const apkDisponivel = release.assets?.some(
            arquivo => arquivo.name === "Camila-TV-Plus.apk"
        );

        if (apkDisponivel && novaVersao > versaoAtual) {
            const aviso = document.createElement("dialog");

            aviso.style.cssText = `
                background: #111827;
                color: white;
                border: 1px solid #374151;
                border-radius: 20px;
                padding: 25px;
                width: 85%;
                max-width: 380px;
                margin: auto;
                text-align: center;
            `;

            aviso.innerHTML = `
                <h2>Nova atualização disponível!</h2>
                <p>Uma nova versão do Camila TV+
                está disponível.</p>

                <button id="atualizarApp" style="
                    background: #3035dc;
                    color: white;
                    padding: 14px;
                    width: 100%;
                    border: none;
                    border-radius: 10px;
                    margin-top: 15px;
                ">Atualizar agora</button>

                <button id="atualizarDepois" style="
                    background: transparent;
                    color: #94a3b8;
                    padding: 12px;
                    border: none;
                ">Mais tarde</button>
            `;

            document.body.appendChild(aviso);
            aviso.showModal();

            aviso.querySelector("#atualizarApp").onclick = async () => {
                try {
                    if (window.mobileBridge?.openExternal) {
                        await window.mobileBridge.openExternal(downloadURL);
                    } else {
                        window.open(downloadURL, "_blank");
                    }
                } catch (erro) {
                    alert("Não foi possível abrir o download.");
                }
            };

            aviso.querySelector("#atualizarDepois").onclick = () => {
                aviso.close();
                aviso.remove();
            };
        }
    } catch (erro) {
        console.error("Erro ao verificar atualização:", erro);
    }
})();
