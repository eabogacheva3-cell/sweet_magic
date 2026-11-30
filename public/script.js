// ============================================================
// 1. ПЕРЕКЛЮЧАТЕЛЬ ТЕМ
// ============================================================
const themeButton = document.getElementById('themeBtn');
themeButton.addEventListener('click', function () {
    document.body.classList.toggle('dark-theme');
    if (document.body.classList.contains('dark-theme')) {
        themeButton.textContent = '☀ Светлая тема';
    } else {
        themeButton.textContent = '🌙 Темная тема';
    }
});

// ============================================================
// 2. ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ
// ============================================================
let allArticles = [];
const postsContainer = document.getElementById('postsContainer');
const searchInput = document.getElementById('searchInput');
const addForm = document.getElementById('addArticleForm');
const postTitleInput = document.getElementById('postTitle');
const postTextInput = document.getElementById('postText');
const postTagsInput = document.getElementById('postTags');

// ============================================================
// 3. ФУНКЦИЯ ОТРИСОВКИ СТАТЕЙ
// ============================================================
function renderArticles(articlesArray) {
    postsContainer.innerHTML = '';
    if (!articlesArray || articlesArray.length === 0) {
        postsContainer.innerHTML = '<p>Статьи не найдены.</p>';
        return;
    }
    articlesArray.forEach(article => {
        const imageHtml = article.image ? `<img src="${article.image}" alt="${article.title}" class="article-image">` : '';
        
        const articleHtml = `
            <article>
                ${imageHtml}
                <header>
                    <h3>${article.title}</h3>
                    <p>Опубликовано: <time datetime="${article.isoDate}">${article.date}</time></p>
                </header>
                <p class="article-text short">${article.text.replace(/\n/g, '<br>')}</p>
                <button class="readmore-btn">Читать далее</button>
                <footer>
                    <p>Теги: ${article.tags}</p>
                    <button class="like-btn" data-id="${article.id}">
                        ❤ Лайк (<span class="like-count">${article.likes || 0}</span>)
                    </button>
                </footer>
            </article>
        `;
        postsContainer.insertAdjacentHTML('beforeend', articleHtml);
    });
    attachLikeHandlers();
    attachReadMoreHandlers();
}

// ============================================================
// 4. ЛАЙКИ (Переключение вкл/выкл)
// ============================================================
function attachLikeHandlers() {
    const likeButtons = document.querySelectorAll('.like-btn');
    
    likeButtons.forEach(function (button) {
        button.addEventListener('click', async function () {
            const countSpan = button.querySelector('.like-count');
            const postId = button.getAttribute('data-id');
            let currentLikes = parseInt(countSpan.textContent) || 0;
            
            // Проверяем, нажат ли лайк (по цвету)
            const isLiked = button.style.backgroundColor === 'rgb(231, 76, 60)' || button.style.backgroundColor === '#e74c3c';

            if (isLiked) {
                currentLikes--;
                button.style.backgroundColor = ''; // Убираем красный
                button.style.color = ''; 
            } else {
                currentLikes++;
                button.style.backgroundColor = '#e74c3c'; // Красим в красный
                button.style.color = 'white'; 
            }
            
            countSpan.textContent = currentLikes;

            // Отправляем на сервер
            try {
                const action = isLiked ? 'unlike' : 'like';
                await fetch(`/api/posts/${postId}/${action}`, { method: 'PATCH' });
            } catch (error) {
                console.error('Не удалось сохранить лайк на сервере', error);
            }
        });
    });
}

// ============================================================
// 5. "ЧИТАТЬ ДАЛЕЕ" / "СВЕРНУТЬ"
// ============================================================
function attachReadMoreHandlers() {
    const readMoreButtons = document.querySelectorAll('.readmore-btn');
    readMoreButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
            const textBlock = btn.previousElementSibling;
            textBlock.classList.toggle('short');
            if (textBlock.classList.contains('short')) {
                btn.textContent = 'Читать далее';
            } else {
                btn.textContent = 'Свернуть';
            }
        });
    });
}

// ============================================================
// 6. ЗАГРУЗКА СТАТЕЙ
// ============================================================
async function loadArticlesFromServer() {
    try {
        const response = await fetch('/api/posts');
        allArticles = await response.json();
        renderArticles(allArticles);
    } catch (error) {
        console.error('Не удалось загрузить статьи с сервера:', error);
        postsContainer.innerHTML = '<p>Ошибка соединения с сервером. Попробуйте позже.</p>';
    }
}
loadArticlesFromServer();

// ============================================================
// 7. ЖИВОЙ ПОИСК
// ============================================================
searchInput.addEventListener('input', function (event) {
    const searchText = event.target.value.toLowerCase().trim();
    const filteredArticles = allArticles.filter(article => {
        const inTitle = article.title.toLowerCase().includes(searchText);
        const inText = article.text.toLowerCase().includes(searchText);
        const inTags = article.tags.toLowerCase().includes(searchText);
        return inTitle || inText || inTags;
    });
    renderArticles(filteredArticles);
});

// ============================================================
// 8. ДОБАВЛЕНИЕ НОВОЙ СТАТЬИ
// ============================================================
addForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    const titleValue = postTitleInput.value.trim();
    const textValue = postTextInput.value.trim();
    const tagsValue = postTagsInput.value.trim() || '#выпечка';
    
    if (titleValue.length < 5 || textValue.length < 10) {
        alert('Пожалуйста, заполните заголовок (от 5 симв.) и текст (от 10 симв.)!');
        return;
    }
    const today = new Date();
    const formattedDate = today.toLocaleDateString('ru-RU', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
    const isoDate = today.toISOString().split('T')[0];
    
    const articleData = {
        title: titleValue,
        date: formattedDate,
        isoDate: isoDate,
        text: textValue,
        tags: tagsValue
    };
    
    try {
        const response = await fetch('/api/posts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(articleData)
        });
        if (response.ok) {
            const createdArticle = await response.json();
            allArticles.unshift(createdArticle);
            renderArticles(allArticles);
            addForm.reset();
        } else {
            alert('Ошибка при сохранении статьи на сервере.');
        }
    } catch (error) {
        console.error('Сетевая ошибка:', error);
    }
});

