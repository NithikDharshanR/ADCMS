import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

const dbUrl = process.env.DATABASE_URL || 'file:./database.sqlite';
const DB_PATH = dbUrl.replace('file:', '');

let sqliteDb: Database.Database;

try {
  sqliteDb = new Database(DB_PATH);
} catch (err: any) {
  if (err.code === 'SQLITE_CORRUPT') {
    console.error('Database disk image is malformed. Deleting and recreating...');
    if (fs.existsSync(DB_PATH)) {
      fs.unlinkSync(DB_PATH);
    }
    sqliteDb = new Database(DB_PATH);
  } else {
    throw err;
  }
}

// Helper to convert PostgreSQL $1, $2 to SQLite ?
const convertQuery = (text: string) => {
  if (!text) return '';
  return text.replace(/\$\d+/g, '?');
};

const executeQuery = (text: string, params: any[] = []) => {
  const sql = convertQuery(text);
  const stmt = sqliteDb.prepare(sql);
  
  // Convert booleans to 1/0 and undefined to null for SQLite
  const safeParams = params.map(p => {
    if (typeof p === 'boolean') return p ? 1 : 0;
    if (p === undefined) return null;
    return p;
  });
  
  if (stmt.reader) {
    const rows = stmt.all(safeParams);
    return { rows, rowCount: rows.length };
  } else {
    const info = stmt.run(safeParams);
    return { rows: [], rowCount: info.changes };
  }
};

const mockClient = {
  query: async (text: string, params?: any[]) => {
    if (text === 'BEGIN' || text === 'COMMIT' || text === 'ROLLBACK') {
      sqliteDb.exec(text);
      return { rows: [], rowCount: 0 };
    }
    return executeQuery(text, params);
  },
  release: () => {}
};

// Initialize schema and seed data if not exists
const initDb = () => {
  const tableExists = sqliteDb.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'").get();
  if (!tableExists) {
    console.log('Initializing SQLite database schema and seed data...');
    sqliteDb.exec(`
      CREATE TABLE users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        is_active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE roles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        description TEXT
      );

      CREATE TABLE departments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        description TEXT
      );

      CREATE TABLE role_assignments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        role_id INTEGER NOT NULL,
        department_id INTEGER,
        session_id INTEGER,
        subject TEXT,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (role_id) REFERENCES roles(id),
        FOREIGN KEY (department_id) REFERENCES departments(id)
      );

      CREATE TABLE students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        roll_no TEXT UNIQUE NOT NULL,
        department_id INTEGER NOT NULL,
        is_final_year BOOLEAN DEFAULT 0,
        uses_transport BOOLEAN DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (department_id) REFERENCES departments(id)
      );

      CREATE TABLE sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        is_active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL,
        session_id INTEGER,
        type TEXT NOT NULL,
        status TEXT NOT NULL,
        declaration_path TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES students(id),
        FOREIGN KEY (session_id) REFERENCES sessions(id)
      );

      CREATE TABLE approvals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        request_id INTEGER NOT NULL,
        department_id INTEGER,
        role_id INTEGER,
        approver_id INTEGER,
        subject TEXT,
        status TEXT NOT NULL,
        remarks TEXT,
        actioned_at DATETIME,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (request_id) REFERENCES requests(id),
        FOREIGN KEY (department_id) REFERENCES departments(id),
        FOREIGN KEY (role_id) REFERENCES roles(id),
        FOREIGN KEY (approver_id) REFERENCES users(id)
      );
    `);

    const hash = bcrypt.hashSync('Password@123', 10);

    // Insert Roles
    const roles = ['STUDENT', 'FACULTY', 'HOD', 'LIBRARY_STAFF', 'FINANCE_STAFF', 'TRANSPORT_STAFF', 'PRINCIPAL', 'ADMIN'];
    const insertRole = sqliteDb.prepare('INSERT INTO roles (name) VALUES (?)');
    roles.forEach(r => insertRole.run(r));

    // Insert Departments
    const depts = ['Computer Science', 'Library', 'Finance', 'Transport', 'Administration'];
    const insertDept = sqliteDb.prepare('INSERT INTO departments (name) VALUES (?)');
    depts.forEach(d => insertDept.run(d));

    // Insert Users
    const insertUser = sqliteDb.prepare('INSERT INTO users (email, password_hash, first_name, last_name) VALUES (?, ?, ?, ?)');
    insertUser.run('student.a@college.edu', hash, 'Student', 'A');
    insertUser.run('student.b@college.edu', hash, 'Student', 'B');
    insertUser.run('student.c@college.edu', hash, 'Student', 'C');
    insertUser.run('faculty.cs1@college.edu', hash, 'Faculty', 'CS1');
    insertUser.run('faculty.cs2@college.edu', hash, 'Faculty', 'CS2');
    insertUser.run('library.staff@college.edu', hash, 'Library', 'Staff');
    insertUser.run('finance.staff@college.edu', hash, 'Finance', 'Staff');
    insertUser.run('transport.staff@college.edu', hash, 'Transport', 'Staff');
    insertUser.run('hod.cs@college.edu', hash, 'HOD', 'CS');
    insertUser.run('principal@college.edu', hash, 'College', 'Principal');
    insertUser.run('admin@college.edu', hash, 'System', 'Admin');

    // Insert Role Assignments
    const insertRA = sqliteDb.prepare('INSERT INTO role_assignments (user_id, role_id, department_id) VALUES (?, ?, ?)');
    insertRA.run(1, 1, 1); // Student A -> STUDENT, CS
    insertRA.run(2, 1, 1); // Student B -> STUDENT, CS
    insertRA.run(3, 1, 1); // Student C -> STUDENT, CS
    insertRA.run(4, 2, 1); // Faculty CS1 -> FACULTY, CS
    insertRA.run(5, 2, 1); // Faculty CS2 -> FACULTY, CS
    insertRA.run(6, 4, 2); // Library Staff -> LIBRARY_STAFF, Library
    insertRA.run(7, 5, 3); // Finance Staff -> FINANCE_STAFF, Finance
    insertRA.run(8, 6, 4); // Transport Staff -> TRANSPORT_STAFF, Transport
    insertRA.run(9, 3, 1); // HOD CS -> HOD, CS
    insertRA.run(10, 7, 5); // Principal -> PRINCIPAL, Admin
    insertRA.run(11, 8, 5); // Admin -> ADMIN, Admin
    
    // Insert Student details
    const insertStudent = sqliteDb.prepare('INSERT INTO students (user_id, roll_no, department_id, is_final_year, uses_transport) VALUES (?, ?, ?, ?, ?)');
    insertStudent.run(1, 'CS2024001', 1, 1, 1); // Student A: final year, uses transport
    insertStudent.run(2, 'CS2024002', 1, 0, 0); // Student B: not final year, no transport
    insertStudent.run(3, 'CS2024003', 1, 0, 1); // Student C: not final year, uses transport
    
    // Insert Session
    const insertSession = sqliteDb.prepare('INSERT INTO sessions (name, start_date, end_date, is_active) VALUES (?, ?, ?, ?)');
    insertSession.run('Spring 2024', '2024-01-01', '2024-05-31', 1);

    console.log('Database initialized and seeded.');
  }
};

try {
  initDb();
} catch (err: any) {
  if (err.code === 'SQLITE_CORRUPT') {
    console.error('Database disk image is malformed during initialization. Deleting and recreating...');
    sqliteDb.close();
    if (fs.existsSync(DB_PATH)) {
      fs.unlinkSync(DB_PATH);
    }
    sqliteDb = new Database(DB_PATH);
    initDb();
  } else {
    throw err;
  }
}

export default {
  query: async (text: string, params?: any[]) => executeQuery(text, params),
  pool: {
    connect: async () => mockClient,
    on: () => {}
  }
};
