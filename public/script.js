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
const postsContainer = document.getElementById('postsContainer');
const searchInput = document.getElementById('searchInput');
const addForm = document.getElementById('addArticleForm');
const postTitleInput = document.getElementById('postTitle');
const postTextInput = document.getElementById('postText');
const postTagsInput = document.getElementById('postTags');

// Встроенные статьи (они появятся сразу, как только откроется сайт)
const defaultArticles = [
    {
        id: 2,
        title: "Шоколадный кекс в микроволновке (СВЧ)",
        date: "27 ноября 2026",
        isoDate: "2026-11-27",
        text: "Вы хотите утром перекусить чего-то сладкого, но у вас ничего нет и надо быстро торопиться по делам? Тогда этот рецепт вам точно подойдет!\nИнгредиенты:\n1. 1 яйцо\n2. 4 столовых ложки муки\n3. 1-2 чайных ложки какао (по вкусу)\n4. Щепотка соды\n5. 2 столовых ложки молока\n\nПриборы:\n1. 1 обычный стакан 300 мл\n2. Чайная ложка\n3. Столовая ложка\n\nСпособ приготовления:\nПоложить все ингредиенты поочередно в кружку и тщательно перемешать. Поставить кружку с тестом в микроволновку (СВЧ) на 2 минуты. Всё готово! Приятного аппетита!",
        tags: "#Выпечка #Кексы #Быстро #СВЧ",
        likes: 0,
        image: "public/cake.jpg",
        liked: false
    },
    {
        id: 1,
        title: "Знакомство с автором канала или всё обо мне",
        date: "27 ноября 2026",
        isoDate: "2026-11-27",
        text: "Доброго времени суток, уважаемые читатели! На главной страничке вы увидели короткую информацию обо мне, но в данном посте я бы хотела рассказать о себе чуть-чуть побольше.\nКак вы уже знаете, я учусь в МПГУ на 4 курсе. Данное направление я выбрала не случайно: мне нравится работать с детьми и учить их чему-то новому! Предметы, которые я буду проводить в будущем, это Информатика и Технология. По правде говоря, на такое направление я попала случайно: изначально я хотела учиться на начально образование, либо дошкольное. Уж так вышло, что попала я на ТиИ.\nКонечно, я была немного расстроена, что не попала туда, куда хотела, но когда я увидела, что попала на бюджет (да-да, бюджет), то я даже забыла, что хотела поступать на началку).\nЯ очень сильно люблю учиться и узнавать что-то новое. Также мне нравится путешествовать, петь, танцевать, плавать, рисовать, читать книги, но больше всего я люблю печь!\nДанное увлечение мне привила мама с ранних лет: мы вместе делали тесто для пельменей, а потом лепили их, пекли шарлотку, делали пиццы и многое другое. Но самое важное, как мне кажется в выпечке, это совместное времяпрепровождение. Именно этот момент делает выпечку намного интереснее!\nВ данном блоге я буду выставлять посты с различными рецептами, будь то пироги, кексы, пирожки, пиццы и т.д. Я очень надеюсь, что вам понравится мой блог. А чтобы меня не потерять, вы можете подписаться на меня в Rutube и Max. Ссылочки я оставила в описании \"Подписка\" на главной странице. Всех вас жду и обнимаю!",
        tags: "#Хобби #Увлечения #Блог #Выпечка",
        likes: 0,
        image: null,
        liked: false
    }
];

// Загружаем статьи (из памяти браузера или базовые)
let allArticles = JSON.parse(localStorage.getItem('myBlogArticles')) || defaultArticles;

function saveToLocalStorage() {
    localStorage.setItem('myBlogArticles', JSON.stringify(allArticles));
}

// ============================================================
// 3. ОТРИСОВКА СТАТЕЙ
// ============================================================
function renderArticles(articlesArray) {
    postsContainer.innerHTML = '';
    if (!articlesArray || articlesArray.length === 0) {
        postsContainer.innerHTML = '<p>Статьи не найдены.</p>';
        return;
    }
    
    const sorted = [...articlesArray].sort((a, b) => b.id - a.id);

    sorted.forEach(article => {
        const imageHtml = article.image ? `<img src="${article.image}" alt="${article.title}" class="article-image">` : '';
        const likeStyle = article.liked ? 'style="background-color: #e74c3c; color: white;"' : '';
        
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
                    <button class="like-btn" data-id="${article.id}" ${likeStyle}>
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
// 4. ЛАЙКИ
// ============================================================
function attachLikeHandlers() {
    const likeButtons = document.querySelectorAll('.like-btn');
    likeButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            const postId = parseInt(button.getAttribute('data-id'));
            const countSpan = button.querySelector('.like-count');
            const article = allArticles.find(a => a.id === postId);
            if (!article) return;

            let currentLikes = parseInt(countSpan.textContent) || 0;

            if (article.liked) {
                article.liked = false;
                article.likes = Math.max(0, currentLikes - 1);
                button.style.backgroundColor = ''; 
                button.style.color = ''; 
            } else {
                article.liked = true;
                article.likes = currentLikes + 1;
                button.style.backgroundColor = '#e74c3c'; 
                button.style.color = 'white'; 
            }
            
            countSpan.textContent = article.likes;
            saveToLocalStorage();
        });
    });
}

// ============================================================
// 5. ЧИТАТЬ ДАЛЕЕ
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
// 6. ПОИСК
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
// 7. ДОБАВЛЕНИЕ СТАТЕЙ
// ============================================================
addForm.addEventListener('submit', function (event) {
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
    
    const newArticle = {
        id: Date.now(),
        title: titleValue,
        date: formattedDate,
        isoDate: isoDate,
        text: textValue,
        tags: tagsValue,
        likes: 0,
        liked: false,
        image: null
    };

    allArticles.unshift(newArticle);
    saveToLocalStorage();
    renderArticles(allArticles);
    addForm.reset();
    alert('Статья успешно добавлена!');
});

// Первоначальный запуск
renderArticles(allArticles);
