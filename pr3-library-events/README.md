# ПР3. Узлы и события

Сквозной проект «Библиотека»: класс Library, поиск, сортировка, выдача.

Файлы:
- `library.js` - класс `Library`: конструктор `{ books, users, loans }`, `currentUser = null`, метод `find({ query, genre, sortKey, sortDir })` (поиск без регистра, localeCompare "ru", сортировка копии массива), `takeBook(bookId)` с ошибками («Войдите, чтобы взять книгу», «Книга не найдена», «Книга уже выдана»), `getActiveLoans(userId)`
- `app.js` - состояние страницы, `renderCatalog`, `renderMyBooks`, `refresh()`, подписки: поиск (input), жанр (change), сортировка по `th[data-sort]` с обратным порядком при повторном клике, кнопки «Взять» с try/catch и alert
- `library.html` - подключены `data.js`, `library.js`, `app.js` (defer)

3.1 и 3.2 выполняются в консоли (перемещение строк, template, подписки, Esc, removeEventListener, event.type/target/координаты) - шаги описаны в задании.

Запуск: открыть `library.html` (или через Live Server). Пока вход не сделан, `library.currentUser = users[0]` (требование 3.5).
