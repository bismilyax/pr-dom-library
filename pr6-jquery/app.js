"use strict";

// Практическая работа №6: те же события и функции работы с DOM,
// что в работах 2-5, но через jQuery (6.1 и 6.2).

const state = { query: "", genre: "", sortKey: "", sortDir: 1 };
const library = new Library();

// ===== Сообщения и обёртка действий =====

function showMessage(text) {
  $("#message").text(text || "");
}

function act(fn) {
  try {
    fn();
    library.save();
  } catch (e) {
    showMessage(e.message);
  }
}

// ===== Отрисовка (6.2: создание DOM через jQuery) =====

function stars(rating) {
  if (!rating) return "";
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}

// строка каталога собирается jQuery-цепочкой,
// текст записывается через .text() - безопасно для чужих данных
function createRow(book) {
  const tr = $("<tr class='book'>")
    .attr("data-id", book.id)
    .attr("data-genre", book.genre)
    .attr("data-available", book.available);

  tr.append($("<td class='title'>").text(book.title));
  tr.append($("<td class='author'>").text(book.author));
  tr.append($("<td class='year'>").text(book.year));
  tr.append($("<td class='genre'>").text(book.genre));
  tr.append($("<td class='rating'>").text(book.rating));

  const btn = $("<button class='take' type='button'>").text(
    book.available ? "Взять" : "Выдана"
  );
  if (!book.available) {
    btn.prop("disabled", true);
    tr.addClass("unavailable");
  }
  tr.append($("<td>").append(btn));
  return tr;
}

function renderCatalog(list) {
  $("#books tbody").empty().append(list.map(createRow));
}

// «Мои книги»: активные выдачи + кнопка «Вернуть»
function renderMyBooks() {
  const list = $("#my-list").empty();
  if (!library.currentUser) return;
  for (const loan of library.getActiveLoans(library.currentUser.id)) {
    const book = library.books.find((b) => b.id === loan.bookId);
    const li = $("<li>").attr("data-loan-id", loan.id);
    li.text(`${book.title} — взята ${loan.takenAt} `);
    li.append($("<button class='return' type='button'>").text("Вернуть"));
    list.append(li);
  }
}

// «История»: возвращённые книги со звёздами и выбором оценки
function renderHistory() {
  const list = $("#history").empty();
  if (!library.currentUser) return;
  for (const loan of library.getHistory(library.currentUser.id)) {
    const book = library.books.find((b) => b.id === loan.bookId);
    const li = $("<li>").attr("data-loan-id", loan.id);
    li.text(`${book.title} — ${stars(loan.rating)} `);
    const select = $("<select class='rating'>");
    select.append($("<option>").val("").text("оценить"));
    for (let value = 1; value <= 5; value++) {
      const option = $("<option>").val(value).text(value);
      if (loan.rating === value) option.prop("selected", true);
      select.append(option);
    }
    li.append(select);
    list.append(li);
  }
}

function refresh() {
  renderCatalog(library.find(state));
  renderMyBooks();
  renderHistory();
}

// ===== 6.1. Вход и выход (события через .on) =====

function renderAuth() {
  const auth = $("#auth");
  if (library.currentUser) {
    auth.text(`${library.currentUser.name}. `);
    auth.append($("<button id='logout-btn' type='button'>").text("Выйти"));
  } else {
    auth.text("Гость. ");
    auth.append($("<button id='login-btn' type='button'>").text("Войти"));
  }
}

// делегирование: один .on на #auth
$("#auth").on("click", "#login-btn", () => {
  const form = $("#login");
  form.toggleClass("hidden");
  const hidden = form.hasClass("hidden");
  $("#login-btn").text(hidden ? "Войти" : "Закрыть");
});

$("#auth").on("click", "#logout-btn", () => {
  act(() => {
    library.logout();
    showMessage("");
    renderAuth();
    $("#login").addClass("hidden");
    refresh();
  });
});

$("#login-form").on("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  try {
    library.login(data.login, data.password);
    $("#login-error").text("");
    $(e.target).trigger("reset");
    $("#login").addClass("hidden");
    renderAuth();
    refresh();
  } catch (err) {
    $("#login-error").text(err.message);
  }
});

// ===== 6.1. Поиск, фильтр, сортировка, взятие, возврат, оценка =====

$("#search-form").on("submit", (e) => e.preventDefault());

$("#search-form [name='q']").on("input", (e) => {
  state.query = e.target.value;
  refresh();
});

$("#search-form [name='genre']").on("change", (e) => {
  state.genre = e.target.value;
  refresh();
});

// сортировка: делегирование на thead
$("#books thead").on("click", "th[data-sort]", (e) => {
  const key = e.target.dataset.sort;
  if (state.sortKey === key) {
    state.sortDir = -state.sortDir;
  } else {
    state.sortKey = key;
    state.sortDir = 1;
  }
  refresh();
});

// «Взять»: делегирование на tbody, работает и для новых строк
$("#books tbody").on("click", "button.take", (e) => {
  const row = $(e.target).closest("tr.book");
  act(() => {
    library.takeBook(Number(row.attr("data-id")));
    showMessage("");
    refresh();
  });
});

// «Вернуть»: делегирование на #my-list
$("#my-list").on("click", "button.return", (e) => {
  const li = $(e.target).closest("li");
  act(() => {
    library.returnBook(Number(li.attr("data-loan-id")));
    showMessage("");
    refresh();
  });
});

// оценка: делегирование change на #history
$("#history").on("change", "select.rating", (e) => {
  const select = $(e.target);
  if (select.val() === "") return;
  const li = select.closest("li");
  act(() => {
    library.rateLoan(Number(li.attr("data-loan-id")), Number(select.val()));
    showMessage("");
    renderHistory();
  });
});

// ===== 4.4. Добавление книги (форма через FormData) =====

$("#add-form").on("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  try {
    library.addBook(data);
    $("#add-error").text("");
    $(e.target).trigger("reset");
    refresh();
  } catch (err) {
    $("#add-error").text(err.message);
  }
});

// ===== 5.1. События документа и окна =====

$(window).on("resize", () => {
  console.log("Новая ширина окна:", window.innerWidth);
});

const previousTitle = document.title;
$(document).on("visibilitychange", () => {
  if (document.hidden) {
    document.title = "Вернись";
  } else {
    document.title = previousTitle;
  }
});

// ===== 5.3/5.4. Загрузка данных =====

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
