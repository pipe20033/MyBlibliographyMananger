const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const db = new sqlite3.Database('./database.db', (err) => {
  if (err) console.error('Error al abrir la base de datos:', err.message);
  else console.log('Conectado a la base de datos SQLite.');
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS book_references (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      year INTEGER NOT NULL,
      pdf_url TEXT
    )
  `);

  db.get('SELECT COUNT(*) AS count FROM book_references', (err, row) => {
    if (row && row.count === 0) {
      const stmt = db.prepare('INSERT INTO book_references (title, author, year, pdf_url) VALUES (?, ?, ?, ?)');
      stmt.run('The Practice of Programming', 'Brian W. Kernighan, Rob Pike', 1999, '/pdfs/practice-of-programming.pdf');
      stmt.run('Coders at Work', 'Peter Seibel', 2009, '/pdfs/coders-at-work.pdf');
      stmt.run('Programming Pearls', 'Jon Bentley', 1986, '/pdfs/programming-pearls.pdf');
      stmt.finalize();
      console.log('Tus 3 libros favoritos cargados en la base de datos.');
    }
  });
});

app.get('/api/references', (req, res) => {
  db.all('SELECT * FROM book_references ORDER BY id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/references', (req, res) => {
  const { title, author, year, pdf_url } = req.body;
  const sql = 'INSERT INTO book_references (title, author, year, pdf_url) VALUES (?, ?, ?, ?)';
  
  db.run(sql, [title, author, year, pdf_url || null], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: this.lastID, title, author, year, pdf_url });
  });
});

app.delete('/api/references/:id', (req, res) => {
  db.run('DELETE FROM book_references WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(204).send();
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});
