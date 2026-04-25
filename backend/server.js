const express = require('express');
const { createPool } = require('mysql2/promise');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

const db = createPool({
  host: process.env.MYSQL_HOST || process.env.MYSQLHOST || 'localhost',
  port: Number(process.env.MYSQL_PORT || process.env.MYSQLPORT || 3306),
  user: process.env.MYSQL_USER || process.env.MYSQLUSER || 'root',
  password: process.env.MYSQL_PASSWORD || process.env.MYSQLPASSWORD || 'mysql123',
  database: process.env.MYSQL_DATABASE || process.env.MYSQLDATABASE || 'school',
  connectionLimit: 10,
  ssl: process.env.MYSQL_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
});

async function initDb() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS student (
      id INT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      roll_number VARCHAR(255) NOT NULL,
      class VARCHAR(255)
    )
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS teacher (
      id INT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      subject VARCHAR(255) NOT NULL,
      class VARCHAR(255)
    )
  `);
}

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('SIGINT', async () => {
  await db.end();
  process.exit();
});

const getLastStudentID = async () => {
  const [result] = await db.query('SELECT MAX(id) AS lastID FROM student');
  return result[0].lastID || 0;
};

const getLastTeacherID = async () => {
  const [result] = await db.query('SELECT MAX(id) AS lastID FROM teacher');
  return result[0].lastID || 0;
};

app.get('/', async (req, res) => {
  try {
    const [data] = await db.query('SELECT * FROM student');
    return res.json({ message: 'From Backend!!!', studentData: data });
  } catch (error) {
    console.error('Error fetching student data:', error);
    return res.status(500).json({ error: 'Error fetching student data' });
  }
});

app.get('/student', async (req, res) => {
  try {
    const [data] = await db.query('SELECT * FROM student');
    return res.json(data);
  } catch (error) {
    console.error('Error fetching students:', error);
    return res.status(500).json({ error: 'Error fetching students' });
  }
});

app.get('/teacher', async (req, res) => {
  try {
    const [data] = await db.query('SELECT * FROM teacher');
    return res.json(data);
  } catch (error) {
    console.error('Error fetching teachers:', error);
    return res.status(500).json({ error: 'Error fetching teachers' });
  }
});

app.post('/addstudent', async (req, res) => {
  try {
    const lastStudentID = await getLastStudentID();
    const nextStudentID = lastStudentID + 1;

    const sql = 'INSERT INTO student (id, name, roll_number, class) VALUES (?, ?, ?, ?)';
    await db.query(sql, [nextStudentID, req.body.name, req.body.rollNo, req.body.class]);
    return res.json({ message: 'Student inserted successfully' });
  } catch (error) {
    console.error('Error inserting student:', error);
    return res.status(500).json({ error: 'Error inserting student' });
  }
});

app.post('/addteacher', async (req, res) => {
  try {
    const lastTeacherID = await getLastTeacherID();
    const nextTeacherID = lastTeacherID + 1;

    const sql = 'INSERT INTO teacher (id, name, subject, class) VALUES (?, ?, ?, ?)';
    await db.query(sql, [nextTeacherID, req.body.name, req.body.subject, req.body.class]);
    return res.json({ message: 'Teacher inserted successfully' });
  } catch (error) {
    console.error('Error inserting teacher:', error);
    return res.status(500).json({ error: 'Error inserting teacher' });
  }
});

app.delete('/student/:id', async (req, res) => {
  const studentId = req.params.id;

  try {
    await db.query('DELETE FROM student WHERE id = ?', [studentId]);
    const [rows] = await db.query('SELECT id FROM student ORDER BY id');

    await Promise.all(
      rows.map((row, index) => db.query('UPDATE student SET id = ? WHERE id = ?', [index + 1, row.id]))
    );

    return res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Error deleting student:', error);
    return res.status(500).json({ error: 'Error deleting student' });
  }
});

app.delete('/teacher/:id', async (req, res) => {
  const teacherId = req.params.id;

  try {
    await db.query('DELETE FROM teacher WHERE id = ?', [teacherId]);
    const [rows] = await db.query('SELECT id FROM teacher ORDER BY id');

    await Promise.all(
      rows.map((row, index) => db.query('UPDATE teacher SET id = ? WHERE id = ?', [index + 1, row.id]))
    );

    return res.json({ message: 'Teacher deleted successfully' });
  } catch (error) {
    console.error('Error deleting teacher:', error);
    return res.status(500).json({ error: 'Error deleting teacher' });
  }
});

const PORT = process.env.PORT || 3500;

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server is listening on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  });
