const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const PORT = 3000;

app.use(express.static('public'));
app.use(express.json());

const db = new sqlite3.Database('./blog.db', (err) => {
    if (err) {
        console.error('Ошибка подключения к базе данных:', err.message);
    } else {
        console.log('Успешное подключение к базе данных SQLite (blog.db).');
    }
});

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        date TEXT NOT NULL,
        isoDate TEXT NOT NULL,
        text TEXT NOT NULL,
        tags TEXT DEFAULT '#выпечка',
        likes INTEGER DEFAULT 0,
        image TEXT
    )`);

    db.get('SELECT COUNT(*) AS count FROM posts', (err, row) => {
        if (row.count === 0) {
            const insert = 'INSERT INTO posts (title, date, isoDate, text, tags, image) VALUES (?, ?, ?, ?, ?, ?)';
            
            // Статья 1
            db.run(insert, [
                'Знакомство с автором канала или всё обо мне',
                '27 ноября 2026',
                '2026-11-27',
                `Доброго времени суток, уважаемые читатели! На главной страничке вы увидели короткую информацию обо мне, но в данном посте я бы хотела рассказать о себе чуть-чуть побольше.
Как вы уже знаете, я учусь в МПГУ на 4 курсе. Данное направление я выбрала не случайно: мне нравится работать с детьми и учить их чему-то новому! Предметы, которые я буду проводить в будущем, это Информатика и Технология. По правде говоря, на такое направление я попала случайно: изначально я хотела учиться на начально образование, либо дошкольное. Уж так вышло, что попала я на ТиИ.
Конечно, я была немного расстроена, что не попала туда, куда хотела, но когда я увидела, что попала на бюджет (да-да, бюджет), то я даже забыла, что хотела поступать на началку).
Я очень сильно люблю учиться и узнавать что-то новое. Также мне нравится путешествовать, петь, танцевать, плавать, рисовать, читать книги, но больше всего я люблю печь!
Данное увлечение мне привила мама с ранних лет: мы вместе делали тесто для пельменей, а потом лепили их, пекли шарлотку, делали пиццы и многое другое. Но самое важное, как мне кажется в выпечке, это совместное времяпрепровождение. Именно этот момент делает выпечку намного интереснее!
В данном блоге я буду выставлять посты с различными рецептами, будь то пироги, кексы, пирожки, пиццы и т.д. Я очень надеюсь, что вам понравится мой блог. А чтобы меня не потерять, вы можете подписаться на меня в Rutube и Max. Ссылочки я оставила в описании "Подписка" на главной странице. Всех вас жду и обнимаю!`,
                '#Хобби #Увлечения #Блог #Выпечка',
                null // Нет картинки
            ]);

            // Статья 2 (ИСПРАВЛЕНО в комментарии: фондан -> фонтан)
            db.run(insert, [
                'Шоколадный кекс в микроволновке (СВЧ)',
                '27 ноября 2026',
                '2026-11-27',
                `Вы хотите утром перекусить чего-то сладкого, но у вас ничего нет и надо быстро торопиться по делам? Тогда этот рецепт вам точно подойдет!
Ингредиенты:
1. 1 яйцо
2. 4 столовых ложки муки
3. 1-2 чайных ложки какао (по вкусу)
4. Щепотка соды
5. 2 столовых ложки молока

Приборы:
1. 1 обычный стакан 300 мл
2. Чайная ложка
3. Столовая ложка

Способ приготовления:
Положить все ингредиенты поочередно в кружку и тщательно перемешать. Поставить кружку с тестом в микроволновку (СВЧ) на 2 минуты. Всё готово! Приятного аппетита!`,
                '#Выпечка #Кексы #Быстро #СВЧ',
                '/cake.jpg' // Путь к картинке
            ]);
            
            console.log('Стартовые статьи успешно добавлены в базу данных.');
        }
    });
});

// GET — все статьи
app.get('/api/posts', (req, res) => {
    const sql = 'SELECT * FROM posts ORDER BY id DESC';
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// GET — одна статья по ID
app.get('/api/posts/:id', (req, res) => {
    const sql = 'SELECT * FROM posts WHERE id = ?';
    db.get(sql, [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(row);
    });
});

// POST — добавить статью
app.post('/api/posts', (req, res) => {
    const { title, date, isoDate, text, tags } = req.body;
    if (!title || !text) {
        return res.status(400).json({ error: 'Заголовок и текст статьи обязательны!' });
    }
    const sql = 'INSERT INTO posts (title, date, isoDate, text, tags) VALUES (?, ?, ?, ?, ?)';
    const params = [title, date, isoDate, text, tags || '#выпечка'];
    
    db.run(sql, params, function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({
            id: this.lastID,
            title, date, isoDate, text,
            tags: tags || '#выпечка',
            likes: 0,
            image: null
        });
    });
});

// PATCH — лайк
app.patch('/api/posts/:id/like', (req, res) => {
    const sql = 'UPDATE posts SET likes = likes + 1 WHERE id = ?';
    db.run(sql, [req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Лайк засчитан', changes: this.changes });
    });
});

app.listen(PORT, () => {
    console.log(`Сервер и API запущены: http://localhost:${PORT}`);
});
