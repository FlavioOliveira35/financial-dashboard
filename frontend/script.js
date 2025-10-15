document.addEventListener("DOMContentLoaded", () => {
    // Elementos do DOM
    const modal = document.getElementById("modal");
    const openModalBtn = document.getElementById("open-modal-btn");
    const closeModalBtn = document.getElementById("close-modal-btn");
    const assetInput = document.getElementById("asset-input");
    const addAssetBtn = document.getElementById("add-asset-btn");
    const apiKeyInput = document.getElementById("api-key-input");
    const saveApiKeyBtn = document.getElementById("save-api-key-btn");
    const currentAssetsDiv = document.getElementById("current-assets");
    const stocksTableBody = document.querySelector("#stocks-table tbody");
    const refreshBtn = document.getElementById("refresh-btn");
    const totalAssetsEl = document.getElementById("total-assets");
    const positiveAssetsEl = document.getElementById("positive-assets");
    const negativeAssetsEl = document.getElementById("negative-assets");
    const lastUpdateEl = document.getElementById("last-update");

    // Dados locais
    let assets = JSON.parse(localStorage.getItem("financialAssets")) || [];
    let apiKey = localStorage.getItem("brapiApiKey") || "";

    // Carregar chave API no input
    if (apiKey) {
        apiKeyInput.value = apiKey;
    }

    // Modal
    openModalBtn.addEventListener("click", () => {
        modal.classList.add("active");
        lucide.createIcons();
    });

    closeModalBtn.addEventListener("click", () => {
        modal.classList.remove("active");
    });

    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.classList.remove("active");
        }
    });

    // Salvar chave API
    saveApiKeyBtn.addEventListener("click", () => {
        const key = apiKeyInput.value.trim();
        localStorage.setItem("brapiApiKey", key);
        apiKey = key;
        showNotification("Chave API salva com sucesso!", "success");
    });

    // Adicionar ativo
    addAssetBtn.addEventListener("click", () => {
        const ticker = assetInput.value.trim().toUpperCase();
        if (ticker && !assets.includes(ticker)) {
            assets.push(ticker);
            assetInput.value = "";
            saveAndRender();
            showNotification(`${ticker} adicionado com sucesso!`, "success");
        } else if (assets.includes(ticker)) {
            showNotification(`${ticker} já está na lista!`, "warning");
        }
    });

    // Enter para adicionar
    assetInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") {
            addAssetBtn.click();
        }
    });

    // Remover ativo
    currentAssetsDiv.addEventListener("click", (e) => {
        if (e.target.tagName === "BUTTON" || e.target.closest("button")) {
            const button = e.target.tagName === "BUTTON" ? e.target : e.target.closest("button");
            const assetToRemove = button.dataset.asset;
            assets = assets.filter(asset => asset !== assetToRemove);
            saveAndRender();
            showNotification(`${assetToRemove} removido!`, "info");
        }
    });

    // Atualizar manualmente
    refreshBtn.addEventListener("click", () => {
        fetchStockData();
        refreshBtn.querySelector("i").style.animation = "spin 0.6s ease-in-out";
        setTimeout(() => {
            refreshBtn.querySelector("i").style.animation = "";
        }, 600);
    });

    // Buscar dados da API
    const fetchStockData = async () => {
        if (assets.length === 0) {
            stocksTableBody.innerHTML = `
                <tr class="empty-state">
                    <td colspan="10">
                        <div class="empty-content">
                            <i data-lucide="inbox"></i>
                            <p>Nenhum ativo adicionado</p>
                            <button class="btn-primary" onclick="document.getElementById('open-modal-btn').click()">
                                <i data-lucide="plus"></i>
                                Adicionar Primeiro Ativo
                            </button>
                        </div>
                    </td>
                </tr>
            `;
            lucide.createIcons();
            updateStats(0, 0, 0);
            return;
        }

        const tickers = assets.join(",");
        const apiUrl = `/api/quote/${tickers}${apiKey ? `?token=${apiKey}` : ""}`;

        try {
            stocksTableBody.innerHTML = `
                <tr>
                    <td colspan="10" style="text-align: center; padding: 2rem;">
                        <i data-lucide="loader" style="animation: spin 1s linear infinite; width: 32px; height: 32px;"></i>
                        <p style="margin-top: 0.5rem; color: var(--text-secondary);">Carregando dados...</p>
                    </td>
                </tr>
            `;
            lucide.createIcons();

            const response = await fetch(apiUrl);
            const data = await response.json();

            if (data.results && data.results.length > 0) {
                stocksTableBody.innerHTML = "";
                let positiveCount = 0;
                let negativeCount = 0;

                data.results.forEach((stock, index) => {
                    const changePercent = stock.regularMarketChangePercent || 0;
                    const changeClass = changePercent > 0 ? "positive" : (changePercent < 0 ? "negative" : "");
                    
                    if (changePercent > 0) positiveCount++;
                    if (changePercent < 0) negativeCount++;

                    const row = document.createElement("tr");
                    row.style.animation = `fadeIn 0.5s ease-out ${index * 0.05}s backwards`;
                    row.innerHTML = `
                        <td>${stock.symbol || "N/A"}</td>
                        <td>R$ ${stock.regularMarketPrice ? stock.regularMarketPrice.toFixed(2) : "N/A"}</td>
                        <td class="${changeClass}">${changePercent.toFixed(2)}%</td>
                        <td>${stock.regularMarketVolume ? stock.regularMarketVolume.toLocaleString("pt-BR") : "N/A"}</td>
                        <td>R$ ${stock.marketCap ? (stock.marketCap / 1_000_000_000).toFixed(2) + "B" : "N/A"}</td>
                        <td>R$ ${stock.fiftyTwoWeekHigh ? stock.fiftyTwoWeekHigh.toFixed(2) : "N/A"}</td>
                        <td>R$ ${stock.fiftyTwoWeekLow ? stock.fiftyTwoWeekLow.toFixed(2) : "N/A"}</td>
                        <td>${stock.priceEarnings ? stock.priceEarnings.toFixed(2) : "N/A"}</td>
                        <td>${stock.priceToBook ? stock.priceToBook.toFixed(2) : "N/A"}</td>
                        <td class="positive">${stock.dividendYield ? (stock.dividendYield * 100).toFixed(2) + "%" : "N/A"}</td>
                    `;
                    stocksTableBody.appendChild(row);
                });

                updateStats(assets.length, positiveCount, negativeCount);
                updateLastUpdateTime();
            } else {
                stocksTableBody.innerHTML = `
                    <tr>
                        <td colspan="10" style="text-align: center; padding: 2rem; color: var(--danger-color);">
                            <i data-lucide="alert-circle" style="width: 32px; height: 32px;"></i>
                            <p style="margin-top: 0.5rem;">Nenhum dado encontrado para os ativos selecionados.</p>
                        </td>
                    </tr>
                `;
                lucide.createIcons();
            }
        } catch (error) {
            console.error("Erro ao buscar dados:", error);
            stocksTableBody.innerHTML = `
                <tr>
                    <td colspan="10" style="text-align: center; padding: 2rem; color: var(--danger-color);">
                        <i data-lucide="wifi-off" style="width: 32px; height: 32px;"></i>
                        <p style="margin-top: 0.5rem;">Erro ao carregar dados. Verifique sua conexão.</p>
                    </td>
                </tr>
            `;
            lucide.createIcons();
        }
    };

    // Atualizar estatísticas
    const updateStats = (total, positive, negative) => {
        totalAssetsEl.textContent = total;
        positiveAssetsEl.textContent = positive;
        negativeAssetsEl.textContent = negative;
    };

    // Atualizar horário
    const updateLastUpdateTime = () => {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");
        lastUpdateEl.textContent = `${hours}:${minutes}`;
    };

    // Renderizar lista de ativos
    const renderAssets = () => {
        if (assets.length === 0) {
            currentAssetsDiv.innerHTML = '<p class="empty-message">Nenhum ativo cadastrado ainda.</p>';
            return;
        }

        currentAssetsDiv.innerHTML = "";
        assets.forEach(asset => {
            const assetTag = document.createElement("div");
            assetTag.classList.add("asset-tag");
            assetTag.innerHTML = `
                ${asset}
                <button data-asset="${asset}">×</button>
            `;
            currentAssetsDiv.appendChild(assetTag);
        });
    };

    // Salvar e renderizar
    const saveAndRender = () => {
        localStorage.setItem("financialAssets", JSON.stringify(assets));
        renderAssets();
        fetchStockData();
    };

    // Notificação
    const showNotification = (message, type = "info") => {
        const notification = document.createElement("div");
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 1rem 1.5rem;
            background: ${type === "success" ? "var(--success-color)" : type === "warning" ? "var(--warning-color)" : "var(--primary-color)"};
            color: white;
            border-radius: 0.5rem;
            box-shadow: var(--shadow-lg);
            z-index: 10000;
            animation: slideIn 0.3s ease-out;
            font-weight: 600;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = "fadeOut 0.3s ease-out";
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    };

    // Inicializar
    renderAssets();
    fetchStockData();

    // Atualizar a cada 30 minutos (1800000 ms)
    setInterval(fetchStockData, 1800000);
});

