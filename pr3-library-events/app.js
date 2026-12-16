"use strict";

// Практическая работа №3: состояние страницы, отрисовка каталога,
// подписки на события и выдача книги.

// 3.4. Состояние страницы
const state = { query: "", genre: "", sortKey: "", sortDir: 1 };

const library = new Library({ books, users, loans });
// Пока нет формы входа, работаем от первого пользователя (требование 3.5)
library.currentUser = users[0];

// ===== Отрисовка каталога (из работы 2) =====

function createRow(book) {
  const tr = document.createElement("tr");
  tr.className = "book";
  tr.dataset.id = book.id;
  tr.dataset.genre = book.genre;
  tr.dataset.available = String(book.available);

  const tdTitle = document.createElement("td");
  tdTitle.className = "title";
  tdTitle.textContent = book.title;

  const tdAuthor = document.createElement("td");
  tdAuthor.className = "author";
  tdAuthor.textContent = book.author;

  const tdYear = document.createElement("td");
  tdYear.className = "year";
  tdYear.textContent = book.year;

  const tdGenre = document.createElement("td");
  tdGenre.className = "genre";
  tdGenre.textContent = book.genre;

  const tdRating = document.createElement("td");
  tdRating.className = "rating";
  tdRating.textContent = book.rating;

  const tdAction = document.createElement("td");
  const btn = document.createElement("button");
  btn.className = "take";
  btn.type = "button";
  if (book.available) {
    btn.textContent = "Взять";
    // 3.5. подписка на кнопку «Взять»
    btn.addEventListener("click", () => take(book.id));
  } else {
    btn.textContent = "Выдана";
    btn.disabled = true;
    tr.classList.add("unavailable");
  }
  tdAction.append(btn);

  tr.append(tdTitle, tdAuthor, tdYear, tdGenre, tdRating, tdAction);
  return tr;
}

function renderCatalog(list) {
  const tbody = document.querySelector("#books tbody");
  tbody.replaceChildren(...list.map(createRow));
}

// «Мои книги» из активных выдач класса
function renderMyBooks() {
  const list = document.getElementById("my-list");
  list.replaceChildren();
  if (!library.currentUser) return;
  for (const loan of library.getActiveLoans(library.currentUser.id)) {
    const book = library.books.find((b) => b.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.bookId = String(book.id);
    li.textContent = `${book.title} — взята ${loan.takenAt}`;
    list.append(li);
  }
}

// 3.4. refresh() рисует library.find(state)
function refresh() {
  renderCatalog(library.find(state));
  renderMyBooks();
}

// ===== Подписки на события =====

// форма поиска не должна перезагружать страницу
document.getElementById("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
});

// поле q: событие input
document.querySelector("#search-form [name='q']").addEventListener("input", (e) => {
  state.query = e.target.value;
  refresh();
});

// выбор жанра: событие change
document.querySelector("#search-form [name='genre']").addEventListener("change", (e) => {
  state.genre = e.target.value;
  refresh();
});

// клик по заголовку th[data-sort]: повторный клик по тому же столбцу
// меняет порядок на обратный
for (const th of document.querySelectorAll("#books th[data-sort]")) {
  th.addEventListener("click", () => {
    const key = th.dataset.sort;
    if (state.sortKey === key) {
      state.sortDir = -state.sortDir;
    } else {
      state.sortKey = key;
      state.sortDir = 1;
    }
    refresh();
  });
}

// 3.5. Взятие книги: try/catch и alert
function take(bookId) {
  try {
    library.takeBook(bookId);
    refresh();
  } catch (e) {
    alert(e.message);
  }
}

// 3.4. Первая отрисовка в конце файла
refresh();
