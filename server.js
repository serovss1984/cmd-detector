const express = require('express');
const path = require('path');
const detectCMS = require('./cms-detector'); // Импортируем наш скрипт

const app = express();
const port = 4001;

// Указываем Express, что будем использовать EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware для обработки данных из формы
app.use(express.urlencoded({ extended: true }));

// Главная страница с формой ввода URL
app.get('/', (req, res) => {
    res.render('index', { result: null });
});

// Обработка POST-запроса с URL
app.post('/detect', async (req, res) => {
    const url = req.body.url;
    if (!url) {
        return res.render('index', { result: 'Пожалуйста, введите URL.', url: null });
    }

    // Вызываем нашу функцию для определения CMS
    const cms = await detectCMS(url);
    
    // Передаем результат в шаблон EJS
    res.render('index', { result: cms, url: url });
});

app.listen(port, () => {
    console.log(`Сервер запущен на порту ${port}`);
    console.log(`Откройте http://localhost:${port} в браузере`);
});