// script.js - Versão Segura e Refatorada

// Inicialização com Config
const sb = supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY);

const state = { 
    products: [], 
    cart: [], 
    selectedFiles: [],
    current: null 
};

const app = {
    load: async () => {
        const { data, error } = await sb.from('products').select('*');
        if(!error) { 
            state.products = data || []; 
            app.render(state.products); 
        }
        document.getElementById('loading-screen').style.display = 'none';
    },

    render: (list) => {
        const div = document.getElementById('products-list');
        div.innerHTML = list.map(p => {
            let img = "https://via.placeholder.com/300";
            try { 
                const media = JSON.parse(p.image_url);
                img = Array.isArray(media) ? media[0] : p.image_url;
            } catch(e) {}
            
            return `
                <div class="card" onclick="app.openModal('${p.id}')">
                    <img src="${img}">
                    <div class="card-info">
                        <strong>${p.name}</strong>
                        <p>R$ ${parseFloat(JSON.parse(p.variations)[0].price).toFixed(2)}</p>
                    </div>
                </div>
            `;
        }).join('');
    },

    success: (msg) => {
        const toast = document.getElementById('success-toast');
        document.getElementById('st-text').innerText = msg;
        toast.classList.add('active');
        setTimeout(() => toast.classList.remove('active'), 3000);
    },

    toggleCart: () => { /* Lógica da sidebar */ }
};

const admin = {
    showLogin: () => { app.showModal('admin-modal'); },

    handleFileSelect: (input) => {
        state.selectedFiles = Array.from(input.files);
    },

    save: async () => {
        const btn = document.getElementById('btn-save');
        const progContainer = document.getElementById('upload-progress-container');
        const progBar = document.getElementById('upload-progress-bar');
        const progText = document.getElementById('progress-percent');

        btn.disabled = true;
        let mediaUrls = [];

        if (state.selectedFiles.length > 0) {
            progContainer.style.display = 'block';
            
            for (let i = 0; i < state.selectedFiles.length; i++) {
                const file = state.selectedFiles[i];
                const fName = `prod_${Date.now()}_${i}`;
                
                await sb.storage.from('images').upload(fName, file);
                
                // Atualiza barra de progresso
                const percent = Math.round(((i + 1) / state.selectedFiles.length) * 100);
                progBar.style.width = percent + '%';
                progText.innerText = percent + '%';

                const { data } = sb.storage.from('images').getPublicUrl(fName);
                mediaUrls.push(data.publicUrl);
            }
        }

        const payload = {
            id: Date.now(),
            name: document.getElementById('f-name').value,
            image_url: JSON.stringify(mediaUrls),
            variations: JSON.stringify([{ name: 'Padrão', price: document.getElementById('f-price-global').value, stock: 10 }])
        };

        const { error } = await sb.from('products').insert([payload]);
        
        if(!error) {
            app.success("Produto salvo!");
            progContainer.style.display = 'none';
            app.load();
        }
        btn.disabled = false;
    }
};

// Inicialização
document.addEventListener('DOMContentLoaded', app.load);