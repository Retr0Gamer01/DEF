## Установка
npm install

## Запуск
node app.js

## Проверка XSS (до защиты)
<script>alert('XSS!')</script>

## После защиты
Скрипт не выполняется благодаря DOMPurify и CSP (helmet)
