const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json()); 

const BOOKS_FILE = path.join(__dirname, 'books.json');

function readBooks() {
  try {
    if (!fs.existsSync(BOOKS_FILE)) return [];
    const data = fs.readFileSync(BOOKS_FILE, 'utf8');
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error('Error reading books file:', err);
    return [];
  }
}

function writeBooks(books) {
  fs.writeFileSync(BOOKS_FILE, JSON.stringify(books, null, 2));
}

app.get('/books', (req, res) => {
  const books = readBooks();
  res.json(books);
});

app.post('/books', (req, res) => {
  const { title, author, available } = req.body;

  if (!title || !author || available === undefined) {
    return res.status(400).json({ error: 'Title, author, and availability are required' });
  }

  const books = readBooks();
  const newId = books.length ? books[books.length - 1].id + 1 : 1;

  const newBook = { id: newId, title, author, available };
  books.push(newBook);

  writeBooks(books);
  res.status(201).json(newBook);
});

app.put('/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const { title, author, available } = req.body;
  const books = readBooks();

  const book = books.find(b => b.id === id);
  if (!book) return res.status(404).json({ error: 'Book not found' });

  if (title !== undefined) book.title = title;
  if (author !== undefined) book.author = author;
  if (available !== undefined) book.available = available;

  writeBooks(books);
  res.json(book);
});

app.delete('/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const books = readBooks();

  const index = books.findIndex(b => b.id === id);
  if (index === -1) return res.status(404).json({ error: 'Book not found' });

  books.splice(index, 1);
  writeBooks(books);

  res.json({ message: 'Book deleted successfully' });
});

app.get('/books/available', (req, res) => {
  const books = readBooks();
  const availableBooks = books.filter(b => b.available === true);
  res.json(availableBooks);
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
