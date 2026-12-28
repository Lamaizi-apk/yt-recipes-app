const recipesContainer = document.getElementById('recipes-container');
const detailView = document.getElementById('detail-view');
const DEFAULT_WORKER_URL = 'https://yt-recipes-worker.med-lamaizi-job.workers.dev';

const translations = {
    ar: {
        'header-title': 'وصفات يوتيوب / YT Recipes',
        'search-placeholder': 'البحث عن وصفة...',
        'yt-mode': 'YouTube AI',
        'manual-mode': 'يدوي',
        'url-placeholder': 'رابط يوتيوب',
        'label-lang': 'لغة الوصفة',
        'lang-auto': 'الأصلية (Original)',
        'lang-ar': 'العربية (Arabic)',
        'lang-fr': 'Français (French)',
        'lang-en': 'English',
        'loading-banner': 'جاري استخراج المقادير والخطوات بالذكاء الاصطناعي...',
        'load-video': 'استخراج الوصفة',
        'title-placeholder': 'عنوان الوصفة',
        'ingredients-placeholder': 'المكونات (واحدة في كل سطر)',
        'steps-placeholder': 'الخطوات (واحدة في كل سطر)',
        'save-recipe': 'حفظ الوصفة',
        'tab-recipes': 'وصفاتي',
        'tab-add': 'إضافة',
        'tab-settings': 'الإعدادات',
        'toast-loading': 'جاري التحميل...',
        'toast-error': 'خطأ في تحميل الوصفة',
        'toast-saved': 'تم حفظ الوصفة!',
        'toast-invalid-url': 'رابط يوتيوب غير صالح',
        'ingredients-label': 'المكونات',
        'steps-label': 'الخطوات',
        'watch-video': 'مشاهدة الفيديو',
        'edit-btn': 'تعديل',
        'delete-btn': 'حذف',
        'ingredients-count': 'مكونات',
        'manual-badge': 'يدوي',
        'confirm-delete': 'هل أنت متأكد؟',
        'empty-state-text': 'لا توجد وصفات بعد',
        'empty-state-btn': '+ إضافة وصفة'
    },
    en: {
        'header-title': 'YT Recipes',
        'search-placeholder': 'Search for a recipe...',
        'yt-mode': 'YouTube AI',
        'manual-mode': 'Manual',
        'url-placeholder': 'YouTube URL',
        'label-lang': 'Recipe Language',
        'lang-auto': 'Original',
        'lang-ar': 'Arabic (العربية)',
        'lang-fr': 'French (Français)',
        'lang-en': 'English',
        'loading-banner': 'Extracting ingredients & steps with AI...',
        'load-video': 'Extract Recipe',
        'title-placeholder': 'Recipe Title',
        'ingredients-placeholder': 'Ingredients (one per line)',
        'steps-placeholder': 'Steps (one per line)',
        'save-recipe': 'Save Recipe',
        'tab-recipes': 'My Recipes',
        'tab-add': 'Add',
        'tab-settings': 'Settings',
        'toast-loading': 'Loading...',
        'toast-error': 'Error loading recipe',
        'toast-saved': 'Recipe saved!',
        'toast-invalid-url': 'Invalid YouTube URL',
        'ingredients-label': 'Ingredients',
        'steps-label': 'Steps',
        'watch-video': 'Watch Video',
        'edit-btn': 'Edit',
        'delete-btn': 'Delete',
        'ingredients-count': 'ingredients',
        'manual-badge': 'Manual',
        'confirm-delete': 'Are you sure?',
        'empty-state-text': 'No recipes yet',
        'empty-state-btn': '+ Add recipe'
    }
};

let currentLang = localStorage.getItem('appLang') || 'ar';

function t(key) {
    return translations[currentLang][key] || key;
}

function updateUI() {
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLang;
    localStorage.setItem('appLang', currentLang);

    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-placeholder]').forEach(el => {
        el.placeholder = t(el.getAttribute('data-placeholder'));
    });
    renderRecipes();
}

function showView(id, btn) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    document.querySelectorAll('.nav button').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
}

window.setMode = function(mode) {
    document.getElementById('mode-yt').classList.toggle('active', mode === 'yt');
    document.getElementById('mode-manual').classList.toggle('active', mode === 'manual');
    document.getElementById('form-yt').style.display = mode === 'yt' ? 'block' : 'none';
};

function getYouTubeId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

function showToast(message) {
    // Basic toast implementation
    alert(message);
}

document.getElementById('load-video').onclick = async () => {
    const url = document.getElementById('yt-url').value;
    const selectedLang = document.getElementById('yt-lang').value;
    const workerUrl = DEFAULT_WORKER_URL;
    const loadBtn = document.getElementById('load-video');
    const loadingBanner = document.getElementById('loading-banner');

    const ytId = getYouTubeId(url);
    if (!ytId) return showToast(translations[currentLang]['toast-invalid-url']);

    document.getElementById('video-preview').innerHTML = `<img src="https://img.youtube.com/vi/${ytId}/0.jpg" style="width:100%">`;

    // Show loading
    loadingBanner.classList.add('visible');
    loadBtn.disabled = true;

    try {
        const response = await fetch(`${workerUrl}?url=${encodeURIComponent(url)}&lang=${selectedLang}`);
        const data = await response.json();
        document.getElementById('recipe-title').value = data.title;
        document.getElementById('recipe-ingredients').value = data.ingredients.join('\n');
        document.getElementById('recipe-steps').value = data.steps.join('\n');
        // Store videoId if the element exists
        if (document.getElementById('yt-id')) document.getElementById('yt-id').value = ytId;
    } catch (e) {
        showToast(translations[currentLang]['toast-error']);
    } finally {
        // Hide loading
        loadingBanner.classList.remove('visible');
        loadBtn.disabled = false;
    }
};

document.getElementById('save-recipe').onclick = () => {
    const modeYt = document.getElementById('mode-yt').classList.contains('active');
    const ytIdInput = document.getElementById('yt-id');
    const r = {
        id: Date.now(),
        ytUrl: modeYt ? document.getElementById('yt-url').value : '',
        videoId: modeYt ? (ytIdInput ? ytIdInput.value : getYouTubeId(document.getElementById('yt-url').value)) : '',
        title: document.getElementById('recipe-title').value,
        ingredients: document.getElementById('recipe-ingredients').value.split('\n').filter(Boolean),
        steps: document.getElementById('recipe-steps').value.split('\n').filter(Boolean),
        source: modeYt ? 'youtube' : 'manual',
        checked: {}
    };
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    recipes.push(r);
    localStorage.setItem('recipes', JSON.stringify(recipes));

    // Clear form
    document.getElementById('recipe-title').value = '';
    document.getElementById('recipe-ingredients').value = '';
    document.getElementById('recipe-steps').value = '';
    document.getElementById('yt-url').value = '';
    if (ytIdInput) ytIdInput.value = '';

    showToast('تم حفظ الوصفة!');
    renderRecipes();
    showView('view-recipes', document.querySelectorAll('.nav button')[0]);
};

document.getElementById('mode-yt').onclick = () => setMode('yt');
document.getElementById('mode-manual').onclick = () => setMode('manual');

document.getElementById('lang-toggle').onclick = () => {
    currentLang = currentLang === 'ar' ? 'en' : 'ar';
    localStorage.setItem('appLang', currentLang);
    updateUI();
    renderRecipes();
};

function renderRecipes() {
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    recipesContainer.innerHTML = '';
    if (recipes.length === 0) {
        recipesContainer.innerHTML = `
            <div class="empty-state">
                <p data-i18n="empty-state-text">${t('empty-state-text')}</p>
                <button class="btn" onclick="showView('view-add', document.querySelectorAll('.nav button')[1])" data-i18n="empty-state-btn">${t('empty-state-btn')}</button>
            </div>`;
        return;
    }
    recipes.forEach(r => {
        const div = document.createElement('div');
        div.className = 'card';
        div.onclick = () => openDetail(r.id);
        const ytId = r.videoId || getYouTubeId(r.ytUrl || '');
        div.innerHTML = `
            ${ytId ? `<img src="https://img.youtube.com/vi/${ytId}/0.jpg">` : '<div style="height:100px;background:var(--card-bg)"></div>'}
            <div class="card-content">
                <h3>${r.title}</h3>
                <p>${r.ingredients.length} ${t('ingredients-count')}</p>
            </div>
            <div class="badge">${r.source === 'youtube' ? 'YouTube' : t('manual-badge')}</div>
        `;
        recipesContainer.appendChild(div);
    });
}

function openDetail(id) {
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    const r = recipes.find(rec => rec.id === id);
    if (!r) return;

    document.getElementById('detail-title').textContent = r.title;
    const content = document.getElementById('detail-content');
    const ytId = r.videoId || getYouTubeId(r.ytUrl || '');

    content.innerHTML = `
        ${ytId ? `<a href="https://youtube.com/watch?v=${ytId}" target="_blank" class="btn">${t('watch-video')}</a>` : ''}
        <h4>${t('ingredients-label')}</h4>
        ${r.ingredients.map((ing, i) => `
            <div class="checkbox-item" onclick="event.stopPropagation()"><input type="checkbox" ${r.checked[('ing-'+i)] ? 'checked' : ''} onchange="toggleItem(${r.id}, 'ing', ${i})"> ${ing}</div>
        `).join('')}
        <h4>${t('steps-label')}</h4>
        ${r.steps.map((step, i) => `
            <div class="checkbox-item" onclick="event.stopPropagation()"><input type="checkbox" ${r.checked[('step-'+i)] ? 'checked' : ''} onchange="toggleItem(${r.id}, 'step', ${i})"> ${step}</div>
        `).join('')}
        <div style="display: flex; gap: 10px; margin-top:20px;">
            <button onclick="editRecipe(${r.id})" style="flex:1;background:var(--accent);color:white;border:none;padding:10px;border-radius:5px;">${t('edit-btn')}</button>
            <button onclick="deleteRecipe(${r.id})" style="flex:1;background:red;color:white;border:none;padding:10px;border-radius:5px;">${t('delete-btn')}</button>
        </div>
    `;
    detailView.classList.add('active');
}

window.editRecipe = function(id) {
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    const r = recipes.find(rec => rec.id === id);
    if (!r) return;

    document.getElementById('recipe-title').value = r.title;
    document.getElementById('recipe-ingredients').value = r.ingredients.join('\n');
    document.getElementById('recipe-steps').value = r.steps.join('\n');

    if (r.source === 'youtube') {
        document.getElementById('yt-url').value = r.ytUrl || '';
        if (document.getElementById('yt-id')) document.getElementById('yt-id').value = r.videoId || '';
        setMode('yt');
    } else {
        setMode('manual');
    }

    // Delete old recipe (to be replaced on save)
    const newRecipes = recipes.filter(rec => rec.id !== id);
    localStorage.setItem('recipes', JSON.stringify(newRecipes));

    showView('view-add', document.querySelectorAll('.nav button')[1]);
    closeDetail();
};

function closeDetail() {
    detailView.classList.remove('active');
}

window.toggleItem = function(recipeId, type, index) {
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    const r = recipes.find(rec => rec.id === recipeId);
    const key = `${type}-${index}`;
    if (r.checked[key]) delete r.checked[key];
    else r.checked[key] = true;
    localStorage.setItem('recipes', JSON.stringify(recipes));
    openDetail(recipeId); // Refresh detail
};

window.deleteRecipe = function(id) {
    if(!confirm(t('confirm-delete'))) return;
    let recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    recipes = recipes.filter(r => r.id !== id);
    localStorage.setItem('recipes', JSON.stringify(recipes));
    closeDetail();
    renderRecipes();
};

updateUI();
