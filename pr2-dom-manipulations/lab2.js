"use strict";
// Практическая работа №2. Манипуляции с DOM
// Формат: код выполняется в консоли на чистом стенде (после F5),
// перед этим блоком вставляется data.js (объявляет books, users, loans).

// ============================================================
// 2.1. Текст и разметка
// ============================================================

// 2.1.A.1 Заголовок через textContent
document.querySelector("h1").textContent = "Библиотека колледжа";

// 2.1.A.2 Текущий год в подвал
document.getElementById("year").textContent = new Date().getFullYear();

// 2.1.A.3 Приветствие через textContent и ссылка «Выйти» через insertAdjacentHTML
const auth = document.getElementById("auth");
auth.textContent = "Здравствуйте, Анна!";
auth.insertAdjacentHTML("beforeend", '<a href="#">Выйти</a>');

// 2.1.A.4 Два варианта с <b>Анна</b>.
// textContent записывает строку буквально: на странице будет виден текст
// «<b>Анна</b>», теги не сработают. innerHTML разбирает разметку:
// «Анна» станет полужирной. Для чужого текста innerHTML опасен.
auth.textContent = "Здравствуйте, <b>Анна</b>!"; // покажет теги как текст
auth.innerHTML = "Здравствуйте, <b>Анна</b>!";   // покажет полужирное имя

// ============================================================
// 2.2. Атрибуты и data-*
// ============================================================

// 2.2.A.1 Значения data-sort всех заголовков, у которых атрибут есть
for (const th of document.querySelectorAll("#books th[data-sort]")) {
  console.log(th.getAttribute("data-sort"));
}

// 2.2.A.2 Кнопкам .take - title: доступным «Взять книгу», выданным «Книга выдана»
for (const tr of document.querySelectorAll("#books tbody tr.book")) {
  const btn = tr.querySelector(".take");
  const available = tr.dataset.available === "true";
  btn.setAttribute("title", available ? "Взять книгу" : "Книга выдана");
}

// 2.2.A.3 «Вернуть» книгу с id=6: dataset.available, кнопка, текст
const row6 = document.querySelector("#books tbody tr[data-id='6']");
row6.dataset.available = "true";
const btn6 = row6.querySelector(".take");
btn6.disabled = false;
btn6.textContent = "Взять";

// 2.2.B. data-* строки -> обычный объект, значения к «правильным» типам
function datasetToObject(el) {
  return { ...el.dataset };
}
function fixTypes(obj) {
  const result = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value === "true") result[key] = true;
    else if (value === "false") result[key] = false;
    else if (value !== "" && !Number.isNaN(Number(value))) result[key] = Number(value);
    else result[key] = value;
  }
  return result;
}
const row = document.querySelector("#books tbody tr.book");
console.log(datasetToObject(row));
console.log(fixTypes(datasetToObject(row)));

// ============================================================
// 2.3. Классы и стили
// ============================================================

// 2.3.A.1 Подсветить строки с рейтингом 4.5 и выше
for (const tr of document.querySelectorAll("#books tbody tr.book")) {
  const rating = Number(tr.querySelector(".rating").textContent);
  if (rating >= 4.5) tr.classList.add("highlight");
}

// 2.3.A.2 Показать форму входа, потом скрыть - только classList
const login = document.getElementById("login");
login.classList.remove("hidden");
login.classList.add("hidden");

// 2.3.A.3 Есть ли у первой строки класс highlight, и её className
const firstRow = document.querySelector("#books tbody tr.book");
console.log("Есть highlight:", firstRow.classList.contains("highlight"));
console.log("className:", firstRow.className);

// 2.3.A.4 Недоступным книгам прозрачность 0.5, потом убрать через removeProperty
for (const tr of document.querySelectorAll("#books tbody tr.book[data-available='false']")) {
  tr.style.opacity = "0.5";
}
for (const tr of document.querySelectorAll("#books tbody tr.book[data-available='false']")) {
  tr.style.removeProperty("opacity");
}

// 2.3.B. «Зебра»: нечётным строкам класс odd; правило .odd добавить из JS
for (const tr of document.querySelectorAll("#books tbody tr.book")) {
  if (Array.from(tr.parentElement.children).indexOf(tr) % 2 === 0) {
    tr.classList.add("odd");
  }
}
const styleTag = document.createElement("style");
styleTag.textContent = ".odd { background: #f4f4f4 }";
document.head.append(styleTag);

// ============================================================
// 2.4. Создаём и перемещаем элементы (список #my-list)
// ============================================================

const myList = document.getElementById("my-list");

// 2.4.A.1 Новый li «Гиперион» в конец (append)
const liHyperion = document.createElement("li");
liHyperion.textContent = "Гиперион";
myList.append(liHyperion);

// 2.4.A.2 li «Война и мир» в начало (prepend)
const liWar = document.createElement("li");
liWar.textContent = "Война и мир";
myList.prepend(liWar);

// 2.4.A.3 li «Собачье сердце» сразу после первого (after)
const liDog = document.createElement("li");
liDog.textContent = "Собачье сердце";
myList.children[0].after(liDog);

// 2.4.A.4 Удалить последний li (remove)
myList.lastElementChild.remove();

// 2.4.A.5 Заменить второй li на «Солярис» (replaceWith)
const liSolaris = document.createElement("li");
liSolaris.textContent = "Солярис";
myList.children[1].replaceWith(liSolaris);

// 2.4.A.6 Копия первой строки каталога: data-id = 7, название «Копия»,
// в конец tbody
const copy = document
  .querySelector("#books tbody tr.book")
  .cloneNode(true);
copy.dataset.id = "7";
copy.querySelector(".title").textContent = "Копия";
document.querySelector("#books tbody").append(copy);

// 2.4.B. То же через insertAdjacentHTML в четыре позиции
myList.insertAdjacentHTML("beforebegin", "<li>beforebegin</li>");
myList.insertAdjacentHTML("afterbegin", "<li>afterbegin</li>");
myList.insertAdjacentHTML("beforeend", "<li>beforeend</li>");
myList.insertAdjacentHTML("afterend", "<li>afterend</li>");

// ============================================================
// 2.5. Каталог из массива
// ============================================================

// createRow(book) - строка каталога из объекта книги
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
  } else {
    btn.textContent = "Выдана";
    btn.disabled = true;
    tr.classList.add("unavailable");
  }
  tdAction.append(btn);

  tr.append(tdTitle, tdAuthor, tdYear, tdGenre, tdRating, tdAction);
  return tr;
}

// renderCatalog(list) - перерисовать tbody из массива книг
function renderCatalog(list) {
  const tbody = document.querySelector("#books tbody");
  tbody.replaceChildren(...list.map(createRow));
}

// Проверочные вызовы
renderCatalog(books);                                   // весь каталог
renderCatalog(books.filter((b) => b.available));        // только доступные
renderCatalog(books.filter((b) => b.genre === "Роман")); // только романы
renderCatalog([...books].sort((a, b) => b.year - a.year)); // по году убыванию (копия!)
renderCatalog([]);                                      // пустая таблица
renderCatalog([{ id: 9, title: "<i>Тест</i>", author: "Т", year: 2000, genre: "Роман", available: true, rating: 5 }]);
// название <i>Тест</i> показывается как текст: createRow использует textContent

// 2.5.B. Звёзды вместо числа рейтинга, data-value хранит число,
// рейтинг 4.7 и выше - класс top
function ratingStars(rating) {
  const full = Math.round(rating);
  return "★".repeat(full) + "☆".repeat(5 - full);
}
for (const tr of document.querySelectorAll("#books tbody tr.book")) {
  const cell = tr.querySelector(".rating");
  const value = Number(cell.textContent);
  cell.dataset.value = cell.textContent;
  cell.textContent = ratingStars(value);
  if (value >= 4.7) cell.classList.add("top");
}

// ============================================================
// 2.6. «Мои книги» из loans
// ============================================================

// renderMyBooks(userId) - книги пользователя, которые ещё не возвращены.
// Формат строки: «Название — взята 2026-11-02»
function renderMyBooks(userId) {
  const list = document.getElementById("my-list");
  list.replaceChildren();
  for (const loan of loans) {
    if (loan.userId === userId && loan.returnedAt === null) {
      const book = books.find((b) => b.id === loan.bookId);
      const li = document.createElement("li");
      li.textContent = `${book.title} — взята ${loan.takenAt}`;
      list.append(li);
    }
  }
}
renderMyBooks(1);  // книги Анны, которые на руках
renderMyBooks(2);  // у Бориса активных выдач нет
renderMyBooks(99); // несуществующий пользователь - пустой список

// 2.6.B. «История»: h3 и ul#history после #my-list; возвращённые книги
// пользователя со звёздами. Пользователь 1: «Война и мир — ★★★★★»
// и «Собачье сердце — ★★★★☆». Невозвращённые книги не попадают.
function ratingStars2(rating) {
  if (rating === null) return "";
  return "★".repeat(rating) + "☆".repeat(5 - rating);
}
const historyTitle = document.createElement("h3");
historyTitle.textContent = "История";
const historyList = document.createElement("ul");
historyList.id = "history";
for (const loan of loans) {
  if (loan.userId === 1 && loan.returnedAt !== null) {
    const book = books.find((b) => b.id === loan.bookId);
    const li = document.createElement("li");
    li.textContent = `${book.title} — ${ratingStars2(loan.rating)}`;
    historyList.append(li);
  }
}
document.getElementById("my").append(historyTitle, historyList);
