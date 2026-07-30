// ===== Library Management System - Data Layer =====
// Uses localStorage to persist books, borrow records, students, librarians, magazines, newspapers

const DB_KEYS = {
  BOOKS: 'lms_books',
  BORROW_RECORDS: 'lms_borrow_records',
  STUDENTS: 'lms_students',
  LIBRARIANS: 'lms_librarians',
  MAGAZINES: 'lms_magazines',
  NEWSPAPERS: 'lms_newspapers',
  INITIALIZED: 'lms_initialized_v2'
};

// ===== Seed Data =====

const SEED_BOOKS = [
  { bookId: 1, title: 'The Pragmatic Programmer', author: 'Andrew Hunt and David Thomas', isbn: '978-0201616224', publishedDate: '2021-10-30', isAvailable: true },
  { bookId: 2, title: 'Design Pattern using C#', author: 'Robert C. Martin', isbn: '978-0132350884', publishedDate: '2023-08-01', isAvailable: true },
  { bookId: 3, title: 'Mastering ASP.NET Core', author: 'Pranaya Kumar Rout', isbn: '978-0451616235', publishedDate: '2022-11-22', isAvailable: true },
  { bookId: 4, title: 'SQL Server with DBA', author: 'Rakesh Kumar', isbn: '978-4562350123', publishedDate: '2020-08-15', isAvailable: true },
  { bookId: 5, title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350882', publishedDate: '2008-08-01', isAvailable: true },
  { bookId: 6, title: 'JavaScript: The Good Parts', author: 'Douglas Crockford', isbn: '978-0596517748', publishedDate: '2008-05-01', isAvailable: true },
  { bookId: 7, title: 'Head First Design Patterns', author: 'Eric Freeman', isbn: '978-0596007126', publishedDate: '2004-10-25', isAvailable: true },
  { bookId: 8, title: 'Refactoring', author: 'Martin Fowler', isbn: '978-0201485677', publishedDate: '2018-11-20', isAvailable: true }
];

const SEED_STUDENTS = [
  { studentId: 1, studentName: 'Alice Johnson', email: 'alice@university.edu', phone: '555-0101' },
  { studentId: 2, studentName: 'Bob Smith', email: 'bob@university.edu', phone: '555-0102' },
  { studentId: 3, studentName: 'Charlie Brown', email: 'charlie@university.edu', phone: '555-0103' },
  { studentId: 4, studentName: 'Diana Prince', email: 'diana@university.edu', phone: '555-0104' },
  { studentId: 5, studentName: 'Edward Norton', email: 'edward@university.edu', phone: '555-0105' },
  { studentId: 6, studentName: 'Fiona Apple', email: 'fiona@university.edu', phone: '555-0106' },
  { studentId: 7, studentName: 'George Lucas', email: 'george@university.edu', phone: '555-0107' },
  { studentId: 8, studentName: 'Hannah Montana', email: 'hannah@university.edu', phone: '555-0108' }
];

const SEED_LIBRARIANS = [
  { librarianId: 1, name: 'Margaret Wilson', age: 42, phone: '555-0201' },
  { librarianId: 2, name: 'James Patterson', age: 35, phone: '555-0202' },
  { librarianId: 3, name: 'Sarah Connor', age: 38, phone: '555-0203' },
  { librarianId: 4, name: 'Michael Chen', age: 29, phone: '555-0204' },
  { librarianId: 5, name: 'Emily Davis', age: 45, phone: '555-0205' },
  { librarianId: 6, name: 'Robert Taylor', age: 51, phone: '555-0206' }
];

const SEED_MAGAZINES = [
  { magazineId: 1, title: 'National Geographic', publisher: 'National Geographic Society', publishDate: '2024-01-15' },
  { magazineId: 2, title: 'Time Magazine', publisher: 'Time Inc.', publishDate: '2024-02-10' },
  { magazineId: 3, title: 'Scientific American', publisher: 'Springer Nature', publishDate: '2024-03-05' },
  { magazineId: 4, title: 'The Economist', publisher: 'The Economist Group', publishDate: '2024-04-20' },
  { magazineId: 5, title: 'Forbes', publisher: 'Forbes Media', publishDate: '2024-05-12' },
  { magazineId: 6, title: 'Wired', publisher: 'Condé Nast', publishDate: '2024-06-08' },
  { magazineId: 7, title: 'Nature', publisher: 'Springer Nature', publishDate: '2024-07-01' }
];

const SEED_NEWSPAPERS = [
  { newspaperId: 1, title: 'The New York Times', publisher: 'The New York Times Company', publishDate: '2024-07-01' },
  { newspaperId: 2, title: 'The Washington Post', publisher: 'Nash Holdings', publishDate: '2024-07-02' },
  { newspaperId: 3, title: 'The Guardian', publisher: 'Guardian Media Group', publishDate: '2024-07-03' },
  { newspaperId: 4, title: 'The Wall Street Journal', publisher: 'Dow Jones & Company', publishDate: '2024-07-04' },
  { newspaperId: 5, title: 'USA Today', publisher: 'Gannett', publishDate: '2024-07-05' },
  { newspaperId: 6, title: 'Financial Times', publisher: 'Nikkei Inc.', publishDate: '2024-07-06' },
  { newspaperId: 7, title: 'The Times of India', publisher: 'Bennett Coleman', publishDate: '2024-07-07' }
];

// ===== Initialization =====
function initializeDB() {
  if (!localStorage.getItem(DB_KEYS.INITIALIZED)) {
    localStorage.setItem(DB_KEYS.BOOKS, JSON.stringify(SEED_BOOKS));
    localStorage.setItem(DB_KEYS.BORROW_RECORDS, JSON.stringify([]));
    localStorage.setItem(DB_KEYS.STUDENTS, JSON.stringify(SEED_STUDENTS));
    localStorage.setItem(DB_KEYS.LIBRARIANS, JSON.stringify(SEED_LIBRARIANS));
    localStorage.setItem(DB_KEYS.MAGAZINES, JSON.stringify(SEED_MAGAZINES));
    localStorage.setItem(DB_KEYS.NEWSPAPERS, JSON.stringify(SEED_NEWSPAPERS));
    localStorage.setItem(DB_KEYS.INITIALIZED, 'true');
  }
}

// ===== Generic Helpers =====

/**
 * Search an array of objects by matching query against specified fields (case-insensitive).
 */
function searchItems(items, query, fields) {
  if (!query || !query.trim()) return items;
  const q = query.trim().toLowerCase();
  return items.filter(item =>
    fields.some(field => {
      const val = item[field];
      return val != null && String(val).toLowerCase().includes(q);
    })
  );
}

/**
 * Paginate an array. Returns { items, currentPage, totalPages, totalItems }.
 */
function paginateItems(items, page, pageSize) {
  pageSize = pageSize || 5;
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  let currentPage = parseInt(page) || 1;
  if (currentPage < 1) currentPage = 1;
  if (currentPage > totalPages) currentPage = totalPages;
  const start = (currentPage - 1) * pageSize;
  const end = start + pageSize;
  return {
    items: items.slice(start, end),
    currentPage,
    totalPages,
    totalItems
  };
}

// ===== Book CRUD =====
function getAllBooks() {
  const data = localStorage.getItem(DB_KEYS.BOOKS);
  return data ? JSON.parse(data) : [];
}

function getBookById(bookId) {
  const books = getAllBooks();
  return books.find(b => b.bookId === parseInt(bookId)) || null;
}

function addBook(book) {
  const books = getAllBooks();
  const maxId = books.length > 0 ? Math.max(...books.map(b => b.bookId)) : 0;
  book.bookId = maxId + 1;
  book.isAvailable = true;
  books.push(book);
  localStorage.setItem(DB_KEYS.BOOKS, JSON.stringify(books));
  return book;
}

function updateBook(bookId, updatedFields) {
  const books = getAllBooks();
  const index = books.findIndex(b => b.bookId === parseInt(bookId));
  if (index === -1) return null;
  books[index] = { ...books[index], ...updatedFields };
  localStorage.setItem(DB_KEYS.BOOKS, JSON.stringify(books));
  return books[index];
}

function deleteBook(bookId) {
  let books = getAllBooks();
  const book = books.find(b => b.bookId === parseInt(bookId));
  if (!book) return false;
  books = books.filter(b => b.bookId !== parseInt(bookId));
  localStorage.setItem(DB_KEYS.BOOKS, JSON.stringify(books));
  // Also remove related borrow records
  let records = getAllBorrowRecords();
  records = records.filter(r => r.bookId !== parseInt(bookId));
  localStorage.setItem(DB_KEYS.BORROW_RECORDS, JSON.stringify(records));
  return true;
}

// ===== Borrow Records =====
function getAllBorrowRecords() {
  const data = localStorage.getItem(DB_KEYS.BORROW_RECORDS);
  return data ? JSON.parse(data) : [];
}

function getBorrowRecordById(recordId) {
  const records = getAllBorrowRecords();
  return records.find(r => r.borrowRecordId === parseInt(recordId)) || null;
}

function getActiveBorrowRecordByBookId(bookId) {
  const records = getAllBorrowRecords();
  return records.find(r => r.bookId === parseInt(bookId) && r.returnDate === null) || null;
}

function createBorrowRecord(bookId, borrowerName, borrowerEmail, phone) {
  const book = getBookById(bookId);
  if (!book) return { success: false, message: 'Book not found.' };
  if (!book.isAvailable) return { success: false, message: `The book '${book.title}' is currently not available for borrowing.` };

  const records = getAllBorrowRecords();
  const maxId = records.length > 0 ? Math.max(...records.map(r => r.borrowRecordId)) : 0;

  const record = {
    borrowRecordId: maxId + 1,
    bookId: parseInt(bookId),
    borrowerName,
    borrowerEmail,
    phone,
    borrowDate: new Date().toISOString(),
    returnDate: null
  };

  records.push(record);
  localStorage.setItem(DB_KEYS.BORROW_RECORDS, JSON.stringify(records));
  updateBook(bookId, { isAvailable: false });

  return { success: true, message: `Successfully borrowed the book: ${book.title}.`, record };
}

function processReturn(borrowRecordId) {
  const records = getAllBorrowRecords();
  const index = records.findIndex(r => r.borrowRecordId === parseInt(borrowRecordId));
  if (index === -1) return { success: false, message: 'Borrow record not found.' };

  const record = records[index];
  if (record.returnDate !== null) {
    const book = getBookById(record.bookId);
    return { success: false, message: `The borrow record for '${book ? book.title : 'this book'}' has already been returned.`, alreadyReturned: true };
  }

  records[index].returnDate = new Date().toISOString();
  localStorage.setItem(DB_KEYS.BORROW_RECORDS, JSON.stringify(records));
  updateBook(record.bookId, { isAvailable: true });

  const book = getBookById(record.bookId);
  return { success: true, message: `Successfully returned the book: ${book ? book.title : ''}.` };
}

// ===== Student CRUD =====
function getAllStudents() {
  const data = localStorage.getItem(DB_KEYS.STUDENTS);
  return data ? JSON.parse(data) : [];
}

function getStudentById(studentId) {
  const students = getAllStudents();
  return students.find(s => s.studentId === parseInt(studentId)) || null;
}

function addStudent(student) {
  const students = getAllStudents();
  const maxId = students.length > 0 ? Math.max(...students.map(s => s.studentId)) : 0;
  student.studentId = maxId + 1;
  students.push(student);
  localStorage.setItem(DB_KEYS.STUDENTS, JSON.stringify(students));
  return student;
}

function updateStudent(studentId, updatedFields) {
  const students = getAllStudents();
  const index = students.findIndex(s => s.studentId === parseInt(studentId));
  if (index === -1) return null;
  students[index] = { ...students[index], ...updatedFields };
  localStorage.setItem(DB_KEYS.STUDENTS, JSON.stringify(students));
  return students[index];
}

function deleteStudent(studentId) {
  let students = getAllStudents();
  students = students.filter(s => s.studentId !== parseInt(studentId));
  localStorage.setItem(DB_KEYS.STUDENTS, JSON.stringify(students));
  return true;
}

// ===== Librarian CRUD =====
function getAllLibrarians() {
  const data = localStorage.getItem(DB_KEYS.LIBRARIANS);
  return data ? JSON.parse(data) : [];
}

function getLibrarianById(librarianId) {
  const librarians = getAllLibrarians();
  return librarians.find(l => l.librarianId === parseInt(librarianId)) || null;
}

function addLibrarian(librarian) {
  const librarians = getAllLibrarians();
  const maxId = librarians.length > 0 ? Math.max(...librarians.map(l => l.librarianId)) : 0;
  librarian.librarianId = maxId + 1;
  librarians.push(librarian);
  localStorage.setItem(DB_KEYS.LIBRARIANS, JSON.stringify(librarians));
  return librarian;
}

function updateLibrarian(librarianId, updatedFields) {
  const librarians = getAllLibrarians();
  const index = librarians.findIndex(l => l.librarianId === parseInt(librarianId));
  if (index === -1) return null;
  librarians[index] = { ...librarians[index], ...updatedFields };
  localStorage.setItem(DB_KEYS.LIBRARIANS, JSON.stringify(librarians));
  return librarians[index];
}

function deleteLibrarian(librarianId) {
  let librarians = getAllLibrarians();
  librarians = librarians.filter(l => l.librarianId !== parseInt(librarianId));
  localStorage.setItem(DB_KEYS.LIBRARIANS, JSON.stringify(librarians));
  return true;
}

// ===== Magazine CRUD =====
function getAllMagazines() {
  const data = localStorage.getItem(DB_KEYS.MAGAZINES);
  return data ? JSON.parse(data) : [];
}

function getMagazineById(magazineId) {
  const magazines = getAllMagazines();
  return magazines.find(m => m.magazineId === parseInt(magazineId)) || null;
}

function addMagazine(magazine) {
  const magazines = getAllMagazines();
  const maxId = magazines.length > 0 ? Math.max(...magazines.map(m => m.magazineId)) : 0;
  magazine.magazineId = maxId + 1;
  magazines.push(magazine);
  localStorage.setItem(DB_KEYS.MAGAZINES, JSON.stringify(magazines));
  return magazine;
}

function updateMagazine(magazineId, updatedFields) {
  const magazines = getAllMagazines();
  const index = magazines.findIndex(m => m.magazineId === parseInt(magazineId));
  if (index === -1) return null;
  magazines[index] = { ...magazines[index], ...updatedFields };
  localStorage.setItem(DB_KEYS.MAGAZINES, JSON.stringify(magazines));
  return magazines[index];
}

function deleteMagazine(magazineId) {
  let magazines = getAllMagazines();
  magazines = magazines.filter(m => m.magazineId !== parseInt(magazineId));
  localStorage.setItem(DB_KEYS.MAGAZINES, JSON.stringify(magazines));
  return true;
}

// ===== Newspaper CRUD =====
function getAllNewspapers() {
  const data = localStorage.getItem(DB_KEYS.NEWSPAPERS);
  return data ? JSON.parse(data) : [];
}

function getNewspaperById(newspaperId) {
  const newspapers = getAllNewspapers();
  return newspapers.find(n => n.newspaperId === parseInt(newspaperId)) || null;
}

function addNewspaper(newspaper) {
  const newspapers = getAllNewspapers();
  const maxId = newspapers.length > 0 ? Math.max(...newspapers.map(n => n.newspaperId)) : 0;
  newspaper.newspaperId = maxId + 1;
  newspapers.push(newspaper);
  localStorage.setItem(DB_KEYS.NEWSPAPERS, JSON.stringify(newspapers));
  return newspaper;
}

function updateNewspaper(newspaperId, updatedFields) {
  const newspapers = getAllNewspapers();
  const index = newspapers.findIndex(n => n.newspaperId === parseInt(newspaperId));
  if (index === -1) return null;
  newspapers[index] = { ...newspapers[index], ...updatedFields };
  localStorage.setItem(DB_KEYS.NEWSPAPERS, JSON.stringify(newspapers));
  return newspapers[index];
}

function deleteNewspaper(newspaperId) {
  let newspapers = getAllNewspapers();
  newspapers = newspapers.filter(n => n.newspaperId !== parseInt(newspaperId));
  localStorage.setItem(DB_KEYS.NEWSPAPERS, JSON.stringify(newspapers));
  return true;
}

// ===== Dashboard Counts =====
function getDashboardCounts() {
  return {
    books: getAllBooks().length,
    students: getAllStudents().length,
    librarians: getAllLibrarians().length,
    magazines: getAllMagazines().length,
    newspapers: getAllNewspapers().length
  };
}

// ===== Helpers =====
function formatDateTime(dateString) {
  if (!dateString) return '';
  const d = new Date(dateString);
  return d.toISOString().replace('T', ' ').substring(0, 19);
}

/**
 * Render pagination controls into a container element.
 * onPageChange(page) is called when a page button is clicked.
 */
function renderPagination(containerId, currentPage, totalPages, onPageChange) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = '';

  if (totalPages <= 1) return;

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Page navigation');
  nav.className = 'pagination-nav';

  const ul = document.createElement('ul');
  ul.className = 'pagination';

  // Previous button
  const prevLi = document.createElement('li');
  prevLi.className = 'page-item' + (currentPage <= 1 ? ' disabled' : '');
  const prevBtn = document.createElement('button');
  prevBtn.className = 'page-link';
  prevBtn.textContent = '« Previous';
  prevBtn.disabled = currentPage <= 1;
  prevBtn.onclick = () => { if (currentPage > 1) onPageChange(currentPage - 1); };
  prevLi.appendChild(prevBtn);
  ul.appendChild(prevLi);

  // Page numbers
  for (let i = 1; i <= totalPages; i++) {
    const li = document.createElement('li');
    li.className = 'page-item' + (i === currentPage ? ' active' : '');
    const btn = document.createElement('button');
    btn.className = 'page-link';
    btn.textContent = i;
    btn.onclick = () => onPageChange(i);
    li.appendChild(btn);
    ul.appendChild(li);
  }

  // Next button
  const nextLi = document.createElement('li');
  nextLi.className = 'page-item' + (currentPage >= totalPages ? ' disabled' : '');
  const nextBtn = document.createElement('button');
  nextBtn.className = 'page-link';
  nextBtn.textContent = 'Next »';
  nextBtn.disabled = currentPage >= totalPages;
  nextBtn.onclick = () => { if (currentPage < totalPages) onPageChange(currentPage + 1); };
  nextLi.appendChild(nextBtn);
  ul.appendChild(nextLi);

  nav.appendChild(ul);
  container.appendChild(nav);
}

// Initialize DB on every page load
document.addEventListener('DOMContentLoaded', () => {
  initializeDB();
});
