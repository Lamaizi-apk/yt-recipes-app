const recipesContainer = document.getElementById('recipes-container');
const detailView = document.getElementById('detail-view');

function showView(id, btn) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    document.querySelectorAll('.nav button').forEach(b => b.classList.remove('active'));
    if(btn) btn.classList.add('active');
}

function getYouTubeId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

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
        const ytId = getYouTubeId(r.ytUrl || '');
        div.innerHTML = `
            ${ytId ? `<img src="https://img.youtube.com/vi/${ytId}/0.jpg">` : '<div style="height:100px;background:var(--card-bg)"></div>'}
            <div class="card-content">
                <h3>${r.title}</h3>
                <p>${r.ingredients.length} مكونات</p>
            </div>
            <div class="badge">${ytId ? 'YouTube' : 'يدوي'}</div>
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
    const ytId = getYouTubeId(r.ytUrl || '');

    const checkedCount = r.checkedItems.length;
    const totalCount = r.ingredients.length + r.steps.length;

    content.innerHTML = `
        ${ytId ? `<a href="https://youtube.com/watch?v=${ytId}" target="_blank" class="btn">Watch Video</a>` : ''}
        <p>${checkedCount} / ${totalCount}</p>
        <h4>Ingredients</h4>
        ${r.ingredients.map((ing, i) => `
            <div class="checkbox-item"><input type="checkbox" ${r.checkedItems.includes('ing-'+i) ? 'checked' : ''} onchange="toggleItem(${r.id}, 'ing', ${i})"> ${ing}</div>
        `).join('')}
        <h4>Steps</h4>
        ${r.steps.map((step, i) => `
            <div class="checkbox-item"><input type="checkbox" ${r.checkedItems.includes('step-'+i) ? 'checked' : ''} onchange="toggleItem(${r.id}, 'step', ${i})"> ${step}</div>
        `).join('')}
        <button onclick="deleteRecipe(${r.id})" style="color:red;background:transparent;border:none;margin-top:20px;">Delete Recipe</button>
    `;
    detailView.classList.add('active');
}

function closeDetail() {
    detailView.classList.remove('active');
}

window.toggleItem = function(recipeId, type, index) {
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    const r = recipes.find(rec => rec.id === recipeId);
    const key = `${type}-${index}`;
    if (r.checkedItems.includes(key)) r.checkedItems = r.checkedItems.filter(i => i !== key);
    else r.checkedItems.push(key);
    localStorage.setItem('recipes', JSON.stringify(recipes));
    openDetail(recipeId); // Refresh detail
};

window.deleteRecipe = function(id) {
    if(!confirm("Are you sure?")) return;
    let recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    recipes = recipes.filter(r => r.id !== id);
    localStorage.setItem('recipes', JSON.stringify(recipes));
    closeDetail();
    renderRecipes();
};

document.getElementById('save-recipe').onclick = () => {
    const r = {
        id: Date.now(),
        ytUrl: document.getElementById('yt-url').value,
        title: document.getElementById('recipe-title').value,
        ingredients: document.getElementById('recipe-ingredients').value.split('\n').filter(Boolean),
        steps: document.getElementById('recipe-steps').value.split('\n').filter(Boolean),
        checkedItems: []
    };
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    recipes.push(r);
    localStorage.setItem('recipes', JSON.stringify(recipes));
    renderRecipes();
    showView('view-recipes', document.querySelectorAll('.nav button')[0]);
};

renderRecipes();
