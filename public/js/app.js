const recipesContainer = document.getElementById('recipes-container');
const detailView = document.getElementById('detail-view');
const DEFAULT_WORKER_URL = 'https://yt-recipes-worker.med-lamaizi-job.workers.dev';

// Initial setup
document.getElementById('worker-url').value = localStorage.getItem('workerUrl') || DEFAULT_WORKER_URL;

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
    const workerUrl = localStorage.getItem('workerUrl') || DEFAULT_WORKER_URL;

    const ytId = getYouTubeId(url);
    if (!ytId) return showToast('رابط يوتيوب غير صالح');

    document.getElementById('video-preview').innerHTML = `<img src="https://img.youtube.com/vi/${ytId}/0.jpg" style="width:100%">`;
    showToast('جاري التحميل...');

    try {
        const response = await fetch(`${workerUrl}?url=${encodeURIComponent(url)}`);
        const data = await response.json();
        document.getElementById('recipe-title').value = data.title;
        document.getElementById('recipe-ingredients').value = data.ingredients.join('\n');
        document.getElementById('recipe-steps').value = data.steps.join('\n');
        // Store videoId if the element exists
        if (document.getElementById('yt-id')) document.getElementById('yt-id').value = ytId;
    } catch (e) {
        showToast('خطأ في تحميل الوصفة');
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

document.getElementById('save-settings').onclick = () => {
    localStorage.setItem('workerUrl', document.getElementById('worker-url').value);
    showToast('تم حفظ الإعدادات');
};

document.getElementById('lang-toggle').onclick = () => {
    const html = document.documentElement;
    const isRtl = html.getAttribute('dir') === 'rtl';
    html.setAttribute('dir', isRtl ? 'ltr' : 'rtl');
};

function renderRecipes() {
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    recipesContainer.innerHTML = '';
    if (recipes.length === 0) {
        recipesContainer.innerHTML = `
            <div class="empty-state">
                <p>لا توجد وصفات بعد</p>
                <button class="btn" onclick="showView('view-add', document.querySelectorAll('.nav button')[1])">+ إضافة وصفة</button>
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
                <p>${r.ingredients.length} مكونات</p>
            </div>
            <div class="badge">${r.source === 'youtube' ? 'YouTube' : 'يدوي'}</div>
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
        ${ytId ? `<a href="https://youtube.com/watch?v=${ytId}" target="_blank" class="btn">مشاهدة الفيديو</a>` : ''}
        <h4>المكونات</h4>
        ${r.ingredients.map((ing, i) => `
            <div class="checkbox-item" onclick="event.stopPropagation()"><input type="checkbox" ${r.checked[('ing-'+i)] ? 'checked' : ''} onchange="toggleItem(${r.id}, 'ing', ${i})"> ${ing}</div>
        `).join('')}
        <h4>الخطوات</h4>
        ${r.steps.map((step, i) => `
            <div class="checkbox-item" onclick="event.stopPropagation()"><input type="checkbox" ${r.checked[('step-'+i)] ? 'checked' : ''} onchange="toggleItem(${r.id}, 'step', ${i})"> ${step}</div>
        `).join('')}
        <div style="display: flex; gap: 10px; margin-top:20px;">
            <button onclick="editRecipe(${r.id})" style="flex:1;background:var(--secondary);color:white;border:none;padding:10px;border-radius:5px;">تعديل</button>
            <button onclick="deleteRecipe(${r.id})" style="flex:1;background:red;color:white;border:none;padding:10px;border-radius:5px;">حذف</button>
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
    if(!confirm("هل أنت متأكد؟")) return;
    let recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    recipes = recipes.filter(r => r.id !== id);
    localStorage.setItem('recipes', JSON.stringify(recipes));
    closeDetail();
    renderRecipes();
};

renderRecipes();
