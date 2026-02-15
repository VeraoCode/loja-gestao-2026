// script.js - Refatorado para Modernidade e Performance

const app = {
    // 1. Carregamento com tratamento de erro robusto
    load: async () => {
        if (!sb) {
            app.showStatusBar("⚠️ Sistema offline. Contacte o suporte.", "err");
            return;
        }

        try {
            // Mostra um estado de "loading" visual se necessário
            const { data, error } = await sb
                .from('products')
                .select('*')
                .order('name', { ascending: true });

            if (error) throw error;

            state.products = data || [];
            app.render(state.products);
            
        } catch (err) {
            console.error("Erro ao carregar produtos:", err.message);
            app.showStatusBar(`Erro: ${err.message}`, "err");
        }
    },

    // 2. Renderização usando Template Literals Otimizados
    render: (list) => {
        const container = document.getElementById('products-list');
        if (!container) return;

        // Limpeza e verificação de lista vazia
        if (list.length === 0) {
            container.innerHTML = app.templates.emptyState();
            return;
        }

        // Mapeia os produtos para o HTML
        container.innerHTML = list.map(product => {
            const { minPrice, hasStock } = app.utils.parseProductData(product);
            const mainImg = app.utils.getImgUrl(product.image_url);

            return `
                <div class="card ${!hasStock ? 'out-of-stock' : ''}" onclick="app.openModal('${product.id}')">
                    ${product.is_promo ? '<span class="tag-promo">OFERTA</span>' : ''}
                    <div class="card-media">
                        <img src="${mainImg}" loading="lazy" alt="${product.name}">
                    </div>
                    <div class="card-info">
                        <span class="category-label">${product.category}</span>
                        <h4 class="product-name">${product.name}</h4>
                        <div class="price-row">
                            <span class="price-from">A partir de</span>
                            <span class="price-value">R$ ${minPrice.toFixed(2)}</span>
                        </div>
                        <span class="tag-delivery">🚚 03-05 dias úteis</span>
                    </div>
                </div>
            `;
        }).join('');
    },

    // 3. Utilitários para limpeza de código
    utils: {
        parseProductData: (p) => {
            const vars = typeof p.variations === 'string' ? JSON.parse(p.variations) : p.variations;
            const prices = vars?.map(v => parseFloat(v.price)) || [0];
            const stock = vars?.reduce((acc, v) => acc + parseInt(v.stock), 0) || 0;
            
            return {
                minPrice: Math.min(...prices),
                hasStock: stock > 0
            };
        },
        getImgUrl: (urlJson) => {
            try {
                const media = JSON.parse(urlJson);
                return Array.isArray(media) ? media[0] : urlJson;
            } catch (e) { return urlJson || "https://via.placeholder.com/300"; }
        }
    }
};