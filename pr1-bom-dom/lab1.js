"use strict";
// Практическая работа №1. BOM, DOM, навигация и поиск
// Каждый блок - отдельное задание. Код рассчитан на вставку в консоль
// на чистом library.html (или подключение как defer-скрипта).

// ============================================================
// 1.1. Паспорт страницы (BOM)
// ============================================================

// 1.1.A.1 Паспорт страницы
console.log("Адрес страницы:", location.href);
console.log("Имя файла из pathname:", location.pathname.split("/").pop());
console.log("Язык браузера:", navigator.language);
console.log("Размер окна:", window.innerWidth, "x", window.innerHeight);
console.log("Есть интернет:", navigator.onLine);

// 1.1.A.2 Имя через prompt; «Отмена» даёт null - тогда «Аноним»
const name = prompt("Как вас зовут?");
console.log(name === null ? "Аноним" : name);

// 1.1.A.3 Через 3 секунды к разделу #my, ещё через 3 - обратно к #catalog
setTimeout(() => {
  location.hash = "#my";
  setTimeout(() => {
    location.hash = "#catalog";
  }, 3000);
}, 3000);

// 1.1.B. Секундомер: раз в секунду пишет «Вы на странице N с»,
// на 10-й секунде останавливается сам
let seconds = 0;
const timerId = setInterval(() => {
  seconds += 1;
  console.log(`Вы на странице ${seconds} с`);
  if (seconds >= 10) {
    clearInterval(timerId);
    console.log("Секундомер остановлен");
  }
}, 1000);

// ============================================================
// 1.2. Карта страницы (дерево)
// ============================================================

// 1.2.A.1 childNodes vs children у nav
const nav = document.querySelector("nav");
console.log("nav.childNodes:", nav.childNodes.length);
console.log("nav.children:", nav.children.length);

// 1.2.A.2 Разница childNodes/children для #my-list, #my и main.
// childNodes считает ВСЕ узлы, включая текст и переносы строк,
// children - только элементы-теги, поэтому числа различаются.
for (const sel of ["#my-list", "#my", "main"]) {
  const el = document.querySelector(sel);
  console.log(sel, "- childNodes:", el.childNodes.length, "children:", el.children.length);
}

// 1.2.A.3 nodeType первого и последнего дочернего узла #my-list.
// 1 - элемент, 3 - текст (в стандарте: ELEMENT_NODE и TEXT_NODE)
const myList = document.getElementById("my-list");
console.log("nodeType первого узла #my-list:", myList.firstChild.nodeType);
console.log("nodeType последнего узла #my-list:", myList.lastChild.nodeType);

// 1.2.B. Рекурсивный подсчёт узлов по типам в поддереве
function countNodes(node) {
  const counts = { 1: 0, 3: 0 };
  if (node.nodeType === 1 || node.nodeType === 3) {
    counts[node.nodeType] += 1;
  }
  for (const child of node.childNodes) {
    const sub = countNodes(child);
    counts[1] += sub[1];
    counts[3] += sub[3];
  }
  return counts;
}
console.log("countNodes(#my-list):", countNodes(myList));

// ============================================================
// 1.3. Навигация по таблице
// Разрешена только одна строка: const table = document.getElementById("books")
// querySelector и getElementsBy... в этом задании не используются
// ============================================================

const table = document.getElementById("books");

// 1.3.A.1 Названия колонок
const columns = Array.from(table.tHead.rows[0].cells).map((c) => c.textContent);
console.log("Колонки:", columns);

// 1.3.A.2 Автор третьей книги
console.log("Автор третьей книги:", table.tBodies[0].rows[2].cells[1].textContent);

// 1.3.A.3 Все строки tbody: «название — год»
for (const row of table.tBodies[0].rows) {
  console.log(row.cells[0].textContent, "-", row.cells[2].textContent);
}

// 1.3.A.4 Название последней книги через lastElementChild
console.log(
  "Последняя книга:",
  table.tBodies[0].lastElementChild.cells[0].textContent
);

// 1.3.A.5 Все data-id проходом только через nextElementSibling
let row = table.tBodies[0].firstElementChild;
while (row) {
  console.log("data-id:", row.dataset.id);
  row = row.nextElementSibling;
}

// 1.3.B. Строка с минимальным годом, без сортировки
let minRow = table.tBodies[0].rows[0];
for (const r of table.tBodies[0].rows) {
  if (Number(r.cells[2].textContent) < Number(minRow.cells[2].textContent)) {
    minRow = r;
  }
}
console.log(
  "Минимальный год:",
  `${minRow.cells[0].textContent} (${minRow.cells[2].textContent})`
);

// ============================================================
// 1.4. Поиск селекторами: десять запросов
// ============================================================

// 1 Все названия книг (массив строк)
const titles = Array.from(
  document.querySelectorAll("#books tbody tr.book .title")
).map((td) => td.textContent);
console.log("1. Названия:", titles);

// 2 Количество доступных книг
const availableCount = document.querySelectorAll(
  "#books tbody tr.book[data-available='true']"
).length;
console.log("2. Доступных книг:", availableCount);

// 3 Названия выданных книг
const issuedTitles = Array.from(
  document.querySelectorAll("#books tbody tr.book[data-available='false'] .title")
).map((td) => td.textContent);
console.log("3. Выданные:", issuedTitles);

// 4 Книги жанра «Фантастика» (по data-genre)
const fantasy = document.querySelectorAll("#books tbody tr[data-genre='Фантастика']");
console.log("4. Фантастика:", fantasy.length, "шт.");

// 5 Книги Булгакова (фильтр массива)
const bulgakov = Array.from(document.querySelectorAll("#books tbody tr.book"))
  .filter((tr) => tr.querySelector(".author").textContent.includes("Булгаков"))
  .map((tr) => tr.querySelector(".title").textContent);
console.log("5. Булгаков:", bulgakov);

// 6 Последняя строка таблицы одним селектором
const lastRow = document.querySelector("#books tbody tr:last-child");
console.log("6. Последняя строка:", lastRow.querySelector(".title").textContent);

// 7 Чётные строки tbody
const evenRows = document.querySelectorAll("#books tbody tr:nth-child(even)");
console.log("7. Чётных строк:", evenRows.length);

// 8 Заголовки th, по которым можно сортировать
const sortable = document.querySelectorAll("#books th[data-sort]");
console.log("8. Сортируемые колонки:", Array.from(sortable).map((th) => th.dataset.sort));

// 9 Ссылки, ведущие на якорь
const anchors = document.querySelectorAll("a[href^='#']");
console.log("9. Якорные ссылки:", anchors.length);

// 10 Обязательные поля формы добавления
const required = document.querySelectorAll("#add-form [required]");
console.log("10. Обязательных полей:", required.length);

// 1.4.B. titlesByGenre(genre) - названия книг жанра; вызов для всех трёх жанров
function titlesByGenre(genre) {
  return Array.from(
    document.querySelectorAll(`#books tbody tr.book[data-genre='${genre}'] .title`)
  ).map((td) => td.textContent);
}
console.log("Роман:", titlesByGenre("Роман"));
console.log("Фантастика:", titlesByGenre("Фантастика"));
console.log("Повесть:", titlesByGenre("Повесть"));

// ============================================================
// 1.5. Очистка таблицы двумя способами (после F5 - каждый способ)
// ============================================================

// Способ 1: replaceChildren() - заменить всех детей на ничего
// const tbody = document.querySelector("#books tbody");
// tbody.replaceChildren();
// console.log(document.getElementsByClassName("book").length); // 0

// Способ 2: удаление через remove(), пока есть строки
// const tbody = document.querySelector("#books tbody");
// while (tbody.firstElementChild) {
//   tbody.firstElementChild.remove();
// }
// console.log(document.getElementsByClassName("book").length); // 0
