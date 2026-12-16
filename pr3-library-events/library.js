"use strict";

// Класс библиотеки: данные, поиск по каталогу, выдача книг.
// Данные приходят из data.js: books, users, loans.

class Library {
  constructor({ books = [], users = [], loans = [] }) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;
  }

  // 3.3. Поиск по названию и автору без учёта регистра, фильтр по жанру,
  // сортировка по sortKey в направлении sortDir (1 - возрастание, -1 - убывание).
  // Работаем с копией массива, сам this.books не меняем.
  find({ query = "", genre = "", sortKey = "", sortDir = 1 } = {}) {
    let result = [...this.books];

    const needle = query.trim().toLowerCase();
    if (needle) {
      result = result.filter(
        (b) =>
          b.title.toLowerCase().includes(needle) ||
          b.author.toLowerCase().includes(needle)
      );
    }

    if (genre) {
      result = result.filter((b) => b.genre === genre);
    }

    if (sortKey) {
      result.sort((a, b) => {
        const av = a[sortKey];
        const bv = b[sortKey];
        if (typeof av === "string") {
          return av.localeCompare(bv, "ru") * sortDir;
        }
        return (av - bv) * sortDir;
      });
    }

    return result;
  }

  // 3.5. Выдача книги текущему пользователю.
  takeBook(bookId) {
    if (!this.currentUser) {
      throw new Error("Войдите, чтобы взять книгу");
    }
    const book = this.books.find((b) => b.id === bookId);
    if (!book) {
      throw new Error("Книга не найдена");
    }
    if (!book.available) {
      throw new Error("Книга уже выдана");
    }
    const id = Math.max(0, ...this.loans.map((l) => l.id)) + 1;
    const today = new Date().toISOString().slice(0, 10);
    const loan = {
      id,
      userId: this.currentUser.id,
      bookId,
      takenAt: today,
      returnedAt: null,
      rating: null,
    };
    this.loans.push(loan);
    book.available = false;
    return loan;
  }

  // Активные выдачи пользователя (книги, которые ещё не возвращены)
  getActiveLoans(userId) {
    return this.loans.filter((l) => l.userId === userId && l.returnedAt === null);
  }
}
