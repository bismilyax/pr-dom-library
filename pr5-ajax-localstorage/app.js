"use strict";

// Практическая работа №4: всплытие/перехват, делегирование,
// вход и выход, добавление книги, возврат и оценка.

const state = { query: "", genre: "", sortKey: "", sortDir: 1 };
// 4.3. library.currentUser = users[0] больше нет: вход через форму
const library = new Library();

// ===== Сообщения и обёртка действий =====

// ошибки действий выводятся сюда
function showMessage(text) {
  const el = document.getElementById("message");
  el.textContent = text || "";
}

// ===== Отрисовка =====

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
  btn.textContent = book.available ? "Взять" : "Выдана";
  btn.disabled = !book.available;
  if (!book.available) tr.classList.add("unavailable");
  tdAction.append(btn);

  tr.append(tdTitle, tdAuthor, tdYear, tdGenre, tdRating, tdAction);
  return tr;
}

function renderCatalog(list) {
  const tbody = document.querySelector("#books tbody");
  tbody.replaceChildren(...list.map(createRow));
}

function stars(rating) {
  if (!rating) return "";
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

// «Мои книги»: активные выдачи + кнопка «Вернуть»
function renderMyBooks() {
  const list = document.getElementById("my-list");
  list.replaceChildren();
  if (!library.currentUser) return;
  for (const loan of library.getActiveLoans(library.currentUser.id)) {
    const book = library.books.find((b) => b.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.loanId = String(loan.id);
    li.textContent = `${book.title} — взята ${loan.takenAt} `;
    const btn = document.createElement("button");
    btn.className = "return";
    btn.type = "button";
    btn.textContent = "Вернуть";
    li.append(btn);
    list.append(li);
  }
}

// «История»: возвращённые книги со звёздами и выбором оценки
function renderHistory() {
  const list = document.getElementById("history");
  if (!list) return;
  list.replaceChildren();
  if (!library.currentUser) return;
  for (const loan of library.getHistory(library.currentUser.id)) {
    const book = library.books.find((b) => b.id === loan.bookId);
    const li = document.createElement("li");
    li.dataset.loanId = String(loan.id);
    li.textContent = `${book.title} — ${stars(loan.rating)}`;
    const select = document.createElement("select");
    select.className = "rating";
    select.append(new Option("оценить", ""));
    for (let value = 1; value <= 5; value++) {
      const option = new Option(value, value);
      if (loan.rating === value) option.selected = true;
      select.append(option);
    }
    li.append(" ", select);
    list.append(li);
  }
}

function refresh() {
  renderCatalog(library.find(state));
  renderMyBooks();
  renderHistory();
}

// ===== 4.3. Вход и выход =====

function renderAuth() {
  const auth = document.getElementById("auth");
  if (library.currentUser) {
    auth.replaceChildren(
      `${library.currentUser.name}. `,
      Object.assign(document.createElement("button"), {
        id: "logout-btn",
        type: "button",
        textContent: "Выйти",
      })
    );
  } else {
    auth.replaceChildren(
      "Гость. ",
      Object.assign(document.createElement("button"), {
        id: "login-btn",
        type: "button",
        textContent: "Войти",
      })
    );
  }
}

// один обработчик на #auth вместо подписок на кнопки (делегирование)
document.getElementById("auth").addEventListener("click", (e) => {
  const loginForm = document.getElementById("login");
  const loginBtn = document.getElementById("login-btn");
  const logoutBtn = document.getElementById("logout-btn");
  if (e.target === loginBtn) {
    loginForm.classList.toggle("hidden");
    loginBtn.textContent = loginForm.classList.contains("hidden")
      ? "Войти"
      : "Закрыть";
  }
  if (e.target === logoutBtn) {
    act(() => {
      library.logout();
      showMessage("");
      renderAuth();
      loginForm.classList.add("hidden");
      refresh();
    });
  }
});

// форма входа
document.getElementById("login-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const errorEl = document.getElementById("login-error");
  const data = Object.fromEntries(new FormData(e.target));
  try {
    library.login(data.login, data.password);
    errorEl.textContent = "";
    e.target.reset();
    document.getElementById("login").classList.add("hidden");
    renderAuth();
    refresh();
  } catch (err) {
    errorEl.textContent = err.message;
  }
});

// ===== 4.2. Делегирование =====

// сортировка: один обработчик на thead вместо цикла по th[data-sort]
document.querySelector("#books thead").addEventListener("click", (e) => {
  const th = e.target.closest("th[data-sort]");
  if (!th) return;
  const key = th.dataset.sort;
  if (state.sortKey === key) {
    state.sortDir = -state.sortDir;
  } else {
    state.sortKey = key;
    state.sortDir = 1;
  }
  refresh();
});

// «Взять»: один обработчик на tbody, работает и для новых строк
document.querySelector("#books tbody").addEventListener("click", (e) => {
  const btn = e.target.closest("button.take");
  if (!btn) return;
  const row = btn.closest("tr.book");
  act(() => {
    library.takeBook(Number(row.dataset.id));
    showMessage("");
    refresh();
  });
});

// «Вернуть»: делегирование на #my-list
document.getElementById("my-list").addEventListener("click", (e) => {
  const btn = e.target.closest("button.return");
  if (!btn) return;
  const li = btn.closest("li");
  act(() => {
    library.returnBook(Number(li.dataset.loanId));
    showMessage("");
    refresh();
  });
});

// оценка: делегирование change на #history
document.getElementById("history").addEventListener("change", (e) => {
  const select = e.target.closest("select.rating");
  if (!select || select.value === "") return;
  const li = select.closest("li");
  act(() => {
    library.rateLoan(Number(li.dataset.loanId), Number(select.value));
    showMessage("");
    renderHistory();
  });
});

// ===== 4.4. Добавление книги через FormData =====

document.getElementById("add-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const errorEl = document.getElementById("add-error");
  const data = Object.fromEntries(new FormData(e.target));
  try {
    library.addBook(data);
    errorEl.textContent = "";
    e.target.reset();
    refresh();
  } catch (err) {
    errorEl.textContent = err.message;
  }
});

// ===== Поиск, фильтр =====

document.getElementById("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
});

document.querySelector("#search-form [name='q']").addEventListener("input", (e) => {
  state.query = e.target.value;
  refresh();
});

document.querySelector("#search-form [name='genre']").addEventListener("change", (e) => {
  state.genre = e.target.value;
  refresh();
});

// ===== 5.1. События документа и окна =====

// при изменении размера окна пишем ширину
window.addEventListener("resize", () => {
  console.log("Новая ширина окна:", window.innerWidth);
});

// вкладка скрыта/показана: меняем заголовок и возвращаем прежний
const previousTitle = document.title;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    document.title = "Вернись";
  } else {
    document.title = previousTitle;
  }
});

// ===== 5.3/5.4. Асинхронная загрузка данных =====

// каждое действие дополнительно сохраняет состояние
function persist() {
  library.save();
}

// обёртка действий: после успешного действия сохраняем состояние
function act(fn) {
  try {
    fn();
    persist();
  } catch (e) {
    showMessage(e.message);
  }
}

async function init() {
  try {
    await library.load();
  } catch (e) {
    showMessage("Не удалось загрузить данные: " + e.message);
    return;
  }
  renderAuth();
  refresh();
}

init();
