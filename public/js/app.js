const langToggle = document.getElementById('lang-toggle');
const appTitle = document.getElementById('app-title');
const loadVideoButton = document.getElementById('load-video');
const extractRecipeButton = document.getElementById('extract-recipe');
const saveRecipeButton = document.getElementById('save-recipe');
const ytUrlInput = document.getElementById('yt-url');
const recipeTitleInput = document.getElementById('recipe-title');
const recipeIngredientsInput = document.getElementById('recipe-ingredients');
const recipeStepsInput = document.getElementById('recipe-steps');
const recipesContainer = document.getElementById('recipes-container');
const searchInput = document.getElementById('search-recipes');
const settingsBtn = document.getElementById('settings-btn');
const settingsModal = document.getElementById('settings-modal');
const workerUrlInput = document.getElementById('worker-url');
const saveSettingsBtn = document.getElementById('save-settings');
const closeSettingsBtn = document.getElementById('close-settings');

function toggleLang() {
    const html = document.documentElement;
    const isRtl = html.getAttribute('dir') === 'rtl';
    html.setAttribute('dir', isRtl ? 'ltr' : 'rtl');
    appTitle.textContent = isRtl ? appTitle.dataset.en : appTitle.dataset.ar;
    loadVideoButton.textContent = isRtl ? loadVideoButton.dataset.en : loadVideoButton.dataset.ar;
    extractRecipeButton.textContent = isRtl ? extractRecipeButton.dataset.en : extractRecipeButton.dataset.ar;
    saveRecipeButton.textContent = isRtl ? saveRecipeButton.dataset.en : saveRecipeButton.dataset.ar;
}

langToggle.addEventListener('click', toggleLang);

settingsBtn.addEventListener('click', () => {
    workerUrlInput.value = localStorage.getItem('workerUrl') || '';
    settingsModal.style.display = 'block';
});

closeSettingsBtn.addEventListener('click', () => settingsModal.style.display = 'none');
saveSettingsBtn.addEventListener('click', () => {
    localStorage.setItem('workerUrl', workerUrlInput.value);
    settingsModal.style.display = 'none';
});

function getYouTubeId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

async function fetchTitle(id) {
    const res = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`);
    const data = await res.json();
    return data.title;
}

loadVideoButton.addEventListener('click', async () => {
    const id = getYouTubeId(ytUrlInput.value);
    const preview = document.getElementById('video-preview');
    if (id) {
        preview.innerHTML = `<img src="https://img.youtube.com/vi/${id}/0.jpg" style="width: 100%;">
                             <a href="https://youtube.com/watch?v=${id}" target="_blank" class="yt-link">Watch on YouTube</a>`;
        if (!recipeTitleInput.value) {
            recipeTitleInput.value = await fetchTitle(id);
        }
    } else {
        preview.textContent = "Invalid URL";
    }
});

extractRecipeButton.addEventListener('click', async () => {
    const workerUrl = localStorage.getItem('workerUrl');
    if (!workerUrl) {
        alert("Please configure Worker URL in settings.");
        return;
    }
    extractRecipeButton.textContent = "Loading...";
    const res = await fetch(`${workerUrl}?url=${encodeURIComponent(ytUrlInput.value)}`);
    const data = await res.json();
    recipeTitleInput.value = data.title;
    recipeIngredientsInput.value = data.ingredients.join('\n');
    recipeStepsInput.value = data.steps.join('\n');
    extractRecipeButton.textContent = "Extract Recipe";
});

function saveRecipe() {
    const ytUrl = ytUrlInput.value;
    const recipe = {
        id: Date.now(),
        ytUrl,
        title: recipeTitleInput.value,
        ingredients: recipeIngredientsInput.value.split('\n'),
        steps: recipeStepsInput.value.split('\n'),
        checkedItems: []
    };
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    recipes.push(recipe);
    localStorage.setItem('recipes', JSON.stringify(recipes));
    renderRecipes();
}

saveRecipeButton.addEventListener('click', saveRecipe);

window.toggleItem = function(recipeId, type, index) {
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    const recipe = recipes.find(r => r.id === recipeId);
    const key = `${type}-${index}`;
    if (recipe.checkedItems.includes(key)) {
        recipe.checkedItems = recipe.checkedItems.filter(item => item !== key);
    } else {
        recipe.checkedItems.push(key);
    }
    localStorage.setItem('recipes', JSON.stringify(recipes));
    renderRecipes();
};

window.toggleDetail = function(id) {
    const detail = document.getElementById(`detail-${id}`);
    detail.classList.toggle('open');
};

function renderRecipes(filter = '') {
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    recipesContainer.innerHTML = '';
    recipes.filter(r => r.title.includes(filter)).forEach(r => {
        const div = document.createElement('div');
        div.className = 'recipe-card';
        div.onclick = (e) => {
            if (e.target.tagName !== 'BUTTON') toggleDetail(r.id);
        };
        const ytId = getYouTubeId(r.ytUrl);
        const ingredientsHtml = r.ingredients.map((ing, i) => `
            <div class="checkbox-item">
                <input type="checkbox" ${r.checkedItems.includes('ing-' + i) ? 'checked' : ''} onchange="toggleItem(${r.id}, 'ing', ${i})">
                ${ing}
            </div>`).join('');
        const stepsHtml = r.steps.map((step, i) => `
            <div class="checkbox-item">
                <input type="checkbox" ${r.checkedItems.includes('step-' + i) ? 'checked' : ''} onchange="toggleItem(${r.id}, 'step', ${i})">
                ${step}
            </div>`).join('');

        div.innerHTML = `<h3>${r.title}</h3>
                         <button onclick="deleteRecipe(${r.id})">Delete</button>
                         <div id="detail-${r.id}" class="recipe-detail">
                            ${ytId ? `<img src="https://img.youtube.com/vi/${ytId}/0.jpg" style="width: 100%;">
                             <a href="https://youtube.com/watch?v=${ytId}" target="_blank" class="yt-link">Watch on YouTube</a>` : ''}
                            <h4>Ingredients</h4>${ingredientsHtml}
                            <h4>Steps</h4>${stepsHtml}
                         </div>`;
        recipesContainer.appendChild(div);
    });
}

window.deleteRecipe = function(id) {
    let recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    recipes = recipes.filter(r => r.id !== id);
    localStorage.setItem('recipes', JSON.stringify(recipes));
    renderRecipes();
};

searchInput.addEventListener('input', (e) => renderRecipes(e.target.value));

renderRecipes();
