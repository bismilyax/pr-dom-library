"use strict";
// Практическая работа №1, задание 1.6. «Разведчик» (scout.js)
// Функции только читают DOM и ничего не меняют.

// Массив всех строк tr.book
function getBookRows() {
  return Array.from(document.querySelectorAll("#books tbody tr.book"));
}

// Строка по data-id или null
function getRowByBookId(id) {
  return getBookRows().find((tr) => tr.dataset.id === String(id)) || null;
}

// Названия доступных книг
function getAvailableTitles() {
  return getBookRows()
    .filter((tr) => tr.dataset.available === "true")
    .map((tr) => tr.querySelector(".title").textContent);
}

// Названия книг, чей автор содержит text (без учёта регистра)
function findByAuthor(text) {
  const needle = String(text).toLowerCase();
  return getBookRows()
    .filter((tr) => tr.querySelector(".author").textContent.toLowerCase().includes(needle))
    .map((tr) => tr.querySelector(".title").textContent);
}

// Строка, в которой лежит кнопка (через closest)
function getRowFromButton(btn) {
  return btn.closest("tr.book");
}

// Массив объектов по книге: id-число, текстовые поля, available - булево
function readBooks() {
  return getBookRows().map((tr) => ({
    id: Number(tr.dataset.id),
    title: tr.querySelector(".title").textContent,
    author: tr.querySelector(".author").textContent,
    year: Number(tr.querySelector(".year").textContent),
    genre: tr.dataset.genre,
    available: tr.dataset.available === "true",
  }));
}

// 1.6.B. Массив чисел из data-book-id списка #my-list
function getMyBookIds() {
  return Array.from(document.querySelectorAll("#my-list li")).map((li) =>
    Number(li.dataset.bookId)
  );
}
