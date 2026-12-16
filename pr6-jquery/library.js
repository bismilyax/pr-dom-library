"use strict";

// Класс библиотеки: данные, поиск, выдача, вход, добавление книг,
// возврат и оценка.

class Library {
  constructor({ books = [], users = [], loans = [] } = {}) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;
  }

  // Поиск по названию и автору без учёта регистра, фильтр по жанру,
  // сортировка по sortKey (sortDir: 1 - возрастание, -1 - убывание).
  // Копию массива сортируем, сам this.books не трогаем.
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

  // 4.3. Вход: неверная пара - ошибка
  login(login, password) {
    const user = this.users.find(
      (u) => u.login === login && u.password === password
    );
    if (!user) {
      throw new Error("Неверный логин или пароль");
    }
    this.currentUser = user;
    return user;
  }

  logout() {
    this.currentUser = null;
  }

  // 3.5. Выдача книги текущему пользователю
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

  // Активные выдачи пользователя
  getActiveLoans(userId) {
    return this.loans.filter((l) => l.userId === userId && l.returnedAt === null);
  }

  // История: возвращённые выдачи пользователя
  getHistory(userId) {
    return this.loans.filter((l) => l.userId === userId && l.returnedAt !== null);
  }

  // 4.4. Добавление книги с проверкой данных
  addBook(data) {
    const errors = [];
    if (!data.title || data.title.trim().length < 2) {
      errors.push("Название должно быть от 2 символов");
    }
    if (!data.author || !data.author.trim()) {
      errors.push("Укажите автора");
    }
    const year = Number(data.year);
    if (!Number.isInteger(year) || year < 1450 || year > 2026) {
      errors.push("Год должен быть целым числом от 1450 до 2026");
    }
    const genres = ["Роман", "Фантастика", "Повесть"];
    if (!genres.includes(data.genre)) {
      errors.push("Жанр: Роман, Фантастика или Повесть");
    }
    if (errors.length) {
      throw new Error(errors.join(". "));
    }

    const id = Math.max(0, ...this.books.map((b) => b.id)) + 1;
    const book = {
      id,
      title: data.title.trim(),
      author: data.author.trim(),
      year,
      genre: data.genre,
      available: true,
      rating: null,
    };
    this.books.push(book);
    return book;
  }

  // 4.5. Возврат книги
  returnBook(loanId) {
    const loan = this.loans.find((l) => l.id === loanId);
    if (!loan) {
      throw new Error("Выдача не найдена");
    }
    if (loan.returnedAt) {
      throw new Error("Книга уже возвращена");
    }
    loan.returnedAt = new Date().toISOString().slice(0, 10);
    const book = this.books.find((b) => b.id === loan.bookId);
    if (book) {
      book.available = true;
    }
    return loan;
  }

  // 4.5. Оценка возвращённой книги
  rateLoan(loanId, rating) {
    const loan = this.loans.find((l) => l.id === loanId);
    if (!loan) {
      throw new Error("Выдача не найдена");
    }
    if (!loan.returnedAt) {
      throw new Error("Сначала верните книгу");
    }
    const value = Number(rating);
    if (!Number.isInteger(value) || value < 1 || value > 5) {
      throw new Error("Оценка должна быть от 1 до 5");
    }
    loan.rating = value;
    return loan;
  }

  // 5.4. Загрузка данных: сначала localStorage (ключ library),
  // если там ничего нет - seed.json через fetch
  async load() {
    const saved = localStorage.getItem("library");
    if (saved) {
      const data = JSON.parse(saved);
      this.books = data.books;
      this.users = data.users;
      this.loans = data.loans;
      if (data.currentUserId) {
        this.currentUser =
          this.users.find((u) => u.id === data.currentUserId) || null;
      }
      return;
    }
    const res = await fetch("seed.json");
    if (!res.ok) {
      throw new Error("HTTP " + res.status);
    }
    const data = await res.json();
    this.books = data.books;
    this.users = data.users;
    this.loans = data.loans;
  }

  // 5.4. Сохранение состояния и id вошедшего пользователя
  save() {
    localStorage.setItem(
      "library",
      JSON.stringify({
        books: this.books,
        users: this.users,
        loans: this.loans,
        currentUserId: this.currentUser ? this.currentUser.id : null,
      })
    );
  }
}
