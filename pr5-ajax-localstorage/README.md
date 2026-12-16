# ПР5. События документа и AJAX

Сквозной проект «Библиотека»: fetch, seed.json, localStorage, события окна и вкладки.

Файлы:
- `library.js` - конструктор с пустыми данными по умолчанию, `async load()` (сначала localStorage с ключом `library`, иначе `fetch("seed.json")` с проверкой `res.ok`), `save()` - сохраняет книги, пользователей, выдачи и id вошедшего; `save()` вызывается в конце login, logout, addBook, takeBook, returnBook, rateLoan
- `app.js` - `resize` пишет ширину окна, `visibilitychange` меняет `document.title` на «Вернись» и возвращает прежний; `async init()` с try/catch: при ошибке «Не удалось загрузить данные: ...», при успехе `refresh()`
- `library.html` - без `data.js`: данные приходят из seed.json/localStorage
- `order.html`, `order.js`, `order2.js` - 5.1: два defer-скрипта; выполняются после разбора страницы в порядке подключения (сначала order.js, потом order2.js)

5.2 (fetch в консоли) выполняется по шагам задания: seed.json (статус, ok, число книг, логины), nothing.json (404, ok = false), http://localhost:9/x.json в try/catch (e.name = TypeError).

Запуск: через Live Server (fetch и seed.json требуют http://). Чтобы сбросить localStorage: выполнить `localStorage.removeItem("library")` и обновить страницу.
