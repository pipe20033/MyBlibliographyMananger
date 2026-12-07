const express = require('express');
const cors = require('cors');
const fs = require('fs');
const initSqlJs = require('sql.js');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

let db;
const DB_FILE = './database.db';

// Función para guardar cambios en el archivo database.db
function saveDatabase() {
  const data = db.export();
  fs.writeFileSync(DB_FILE, Buffer.from(data));
}

// Inicializar SQLite en JavaScript puro
async function startServer() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_FILE)) {
    const fileBuffer = fs.readFileSync(DB_FILE);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS book_references (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      year INTEGER NOT NULL,
      pdf_url TEXT
    )
  `);

  const countResult = db.exec('SELECT COUNT(*) AS count FROM book_references');
  const count = countResult[0].values[0][0];

  if (count === 0) {
    db.run(
      'INSERT INTO book_references (title, author, year, pdf_url) VALUES (?, ?, ?, ?), (?, ?, ?, ?), (?, ?, ?, ?)',
      [
        'The Practice of Programming', 'Brian W. Kernighan, Rob Pike', 1999, '/pdfs/practice-of-programming.pdf',
        'Coders at Work', 'Peter Seibel', 2009, '/pdfs/coders-at-work.pdf',
        'Programming Pearls', 'Jon Bentley', 1986, '/pdfs/programming-pearls.pdf'
      ]
    );
    saveDatabase();
    console.log('Tus 3 libros favoritos cargados en la base de datos.');
  }

  // OBTENER todas las referencias
  app.get('/api/references', (req, res) => {
    const result = db.exec('SELECT * FROM book_references ORDER BY id DESC');
    if (result.length === 0) return res.json([]);

    const columns = result[0].columns;
    const rows = result[0].values.map(row => {
      const obj = {};
      columns.forEach((col, i) => (obj[col] = row[i]));
      return obj;
    });
    res.json(rows);
  });

  // AGREGAR una nueva referencia
  app.post('/api/references', (req, res) => {
    const { title, author, year, pdf_url } = req.body;
    db.run(
      'INSERT INTO book_references (title, author, year, pdf_url) VALUES (?, ?, ?, ?)',
      [title, author, year, pdf_url || null]
    );
    saveDatabase();
    res.status(201).json({ title, author, year, pdf_url });
  });

  // ELIMINAR una referencia
  app.delete('/api/references/:id', (req, res) => {
    db.run('DELETE FROM book_references WHERE id = ?', [req.params.id]);
    saveDatabase();
    res.status(204).send();
  });

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
  });
}

startServer();
