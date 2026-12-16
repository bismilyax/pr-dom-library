# ПР4. Формы, перехват и всплытие

Сквозной проект «Библиотека»: вход/выход, добавление книги, возврат и оценка, делегирование.

Файлы:
- `library.js` - добавлены `login(login, password)` (ошибка «Неверный логин или пароль»), `logout()`, `addBook(data)` с проверкой (название от 2 символов, автор не пустой, год 1450-2026, жанр из списка), `getHistory(userId)`, `returnBook(loanId)`, `rateLoan(loanId, rating)`
- `app.js` - убран автологин; `renderAuth`, `showMessage`, `act`; делегирование: сортировка одним обработчиком на `thead` через `closest("th[data-sort]")`, «Взять» одним обработчиком на `tbody`, «Вернуть» на `#my-list`, оценка на `#history`; формы `#login-form` (ошибка в `#login-error`) и `#add-form` (через FormData, ошибки в `#add-error`); список истории со звёздами и выбором оценки
- `library.html` - добавлен `<p id="message">` для ошибок действий

4.1 выполняется в консоли по шагам из задания (BODY/books/TBODY, capture на #catalog, stopPropagation на tbody).

Запуск: открыть `library.html`. Вход: anna/1234 или boris/qwerty.
