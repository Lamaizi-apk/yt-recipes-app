const langToggle = document.getElementById('lang-toggle');
const appTitle = document.getElementById('app-title');
const loadVideoButton = document.getElementById('load-video');
const saveRecipeButton = document.getElementById('save-recipe');
const ytUrlInput = document.getElementById('yt-url');
const recipeTitleInput = document.getElementById('recipe-title');
const recipeIngredientsInput = document.getElementById('recipe-ingredients');
const recipeStepsInput = document.getElementById('recipe-steps');
const recipesContainer = document.getElementById('recipes-container');
const searchInput = document.getElementById('search-recipes');

function toggleLang() {
    const html = document.documentElement;
    const isRtl = html.getAttribute('dir') === 'rtl';
    html.setAttribute('dir', isRtl ? 'ltr' : 'rtl');
    appTitle.textContent = isRtl ? appTitle.dataset.en : appTitle.dataset.ar;
    loadVideoButton.textContent = isRtl ? loadVideoButton.dataset.en : loadVideoButton.dataset.ar;
    saveRecipeButton.textContent = isRtl ? saveRecipeButton.dataset.en : saveRecipeButton.dataset.ar;
}

langToggle.addEventListener('click', toggleLang);

function getYouTubeId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

loadVideoButton.addEventListener('click', () => {
    const id = getYouTubeId(ytUrlInput.value);
    const preview = document.getElementById('video-preview');
    if (id) {
        preview.innerHTML = `<img src="https://img.youtube.com/vi/${id}/0.jpg" style="width: 100%;">
                             <a href="https://youtube.com/watch?v=${id}" target="_blank">Watch on YouTube</a>`;
    } else {
        preview.textContent = "Invalid URL";
    }
});

function saveRecipe() {
    const recipe = {
        id: Date.now(),
        title: recipeTitleInput.value,
        ingredients: recipeIngredientsInput.value.split('\n'),
        steps: recipeStepsInput.value.split('\n'),
        checklist: {}
    };
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    recipes.push(recipe);
    localStorage.setItem('recipes', JSON.stringify(recipes));
    renderRecipes();
}

saveRecipeButton.addEventListener('click', saveRecipe);

function renderRecipes(filter = '') {
    const recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    recipesContainer.innerHTML = '';
    recipes.filter(r => r.title.includes(filter)).forEach(r => {
        const div = document.createElement('div');
        div.className = 'recipe-card';
        div.innerHTML = `<h3>${r.title}</h3>
                         <button onclick="deleteRecipe(${r.id})">Delete</button>`;
        recipesContainer.appendChild(div);
    });
}

function deleteRecipe(id) {
    let recipes = JSON.parse(localStorage.getItem('recipes') || '[]');
    recipes = recipes.filter(r => r.id !== id);
    localStorage.setItem('recipes', JSON.stringify(recipes));
    renderRecipes();
}

searchInput.addEventListener('input', (e) => renderRecipes(e.target.value));

renderRecipes();
