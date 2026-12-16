# ПР6. Работа с DOM через jQuery

Сквозной проект «Библиотека»: все события и функции работы с DOM переписаны на jQuery (6.1 и 6.2).

Файлы:
- `library.html` - подключён jQuery 3.7.1 (CDN), затем `library.js` и `app.js`; `data.js` больше не подключается (данные из seed.json/localStorage, как в ПР5)
- `library.js` - без изменений относительно ПР5 (класс хранит данные, load/save)
- `app.js` - переписан на jQuery: выборки `$()`, `.text()`, `.attr()`, `.prop()`, `.val()`, `.empty()`, `.append()`, `.toggleClass()`, события через `.on()` с делегированием (`#auth`, `thead th[data-sort]`, `tbody button.take`, `#my-list button.return`, `#history select.rating`), отрисовка каталога через `createRow` на jQuery-цепочках

Запуск: открыть `library.html` через Live Server. Вход: anna/1234 или boris/qwerty.
