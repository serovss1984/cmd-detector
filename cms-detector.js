const axios = require('axios');
const cheerio = require('cheerio');

async function detectCMS(url) {
    try {
        const response = await axios.get(url, { timeout: 10000 });
        const html = response.data;
        const $ = cheerio.load(html);

        // 1. Проверка по meta-тегам
        const generatorMeta = $('meta[name="generator"]').attr('content');
        if (generatorMeta) {
            if (generatorMeta.toLowerCase().includes('wordpress')) {
                return 'WordPress';
            }
            if (generatorMeta.toLowerCase().includes('joomla')) {
                return 'Joomla';
            }
            if (generatorMeta.toLowerCase().includes('drupal')) {
                return 'Drupal';
            }
        }

        // 2. Проверка по специфичным файлам или путям
        // Проверка на WordPress
        if ($('link[href*="wp-content"]').length > 0 || $('script[src*="wp-includes"]').length > 0) {
            return 'WordPress';
        }

        // Проверка на Joomla
        if ($('script[src*="media/system"]').length > 0 || $('link[href*="templates/system"]').length > 0) {
            return 'Joomla';
        }

        // Проверка на Drupal
        if ($('link[href*="/sites/default/files/"]').length > 0 || $('link[href*="core/assets/vendor/"]').length > 0) {
            return 'Drupal';
        }

        // Проверка на Shopify
        if ($('link[href*="/cdn.shopify.com/"]').length > 0 || $('script[src*="/cdn.shopify.com/"]').length > 0) {
            return 'Shopify';
        }

        // Проверка на Tilda (обычно Tilda использует класс t-body)
        if ($('body.t-body').length > 0) {
            return 'Tilda';
        }

        // 3. Проверка по заголовкам HTTP
        const headers = response.headers;
        if (headers['x-generator'] && headers['x-generator'].toLowerCase().includes('joomla')) {
            return 'Joomla (via headers)';
        }

        return 'Не удалось определить CMS';

    } catch (error) {
        if (error.response && error.response.status === 404) {
            return `Сайт не найден. Код ошибки: ${error.response.status}`;
        } else {
            return `Произошла ошибка: ${error.message}`;
        }
    }
}

// Пример использования
const targetUrl = process.argv[2];

if (!targetUrl) {
    console.error('Пожалуйста, укажите URL сайта в качестве аргумента. Например: node cms-detector.js https://example.com');
} else {
    detectCMS(targetUrl)
        .then(cms => {
            console.log(`URL: ${targetUrl}`);
            console.log(`Предполагаемая CMS: ${cms}`);
        });
}

// ЭКСПОРТ ФУНКЦИИ
module.exports = detectCMS;
