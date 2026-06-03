require("dotenv").config();

const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

db.connect((err) => {
  if (err) {
    console.log(err);
    return;
  }
  console.log("MySQL Connected");
});

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
};

app.get("/", (req, res) => {
  res.json({ message: "Library Management System API Running" });
});

app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  db.query(
    "SELECT * FROM users WHERE username = ?",
    [username],
    async (err, result) => {
      if (err) return res.status(500).json(err);

      if (result.length === 0) {
        return res.status(401).json({ message: "Invalid Username" });
      }

      const user = result[0];

      const match = await bcrypt.compare(password, user.password);

      if (!match) {
        return res.status(401).json({ message: "Invalid Password" });
      }

      const token = jwt.sign(
        {
          id: user.id,
          username: user.username
        },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );

      res.json({
        token,
        username: user.username
      });
    }
  );
});


const createDefaultAdmin = async () => {
  const username = "admin";
  const password = "admin123";

  db.query(
    "SELECT * FROM users WHERE username = ?",
    [username],
    async (err, result) => {

      if (err) {
        console.log("Admin check error:", err);
        return;
      }

      if (result.length > 0) {
        console.log("Admin already exists");
        return;
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      db.query(
        "INSERT INTO users(username,password) VALUES(?,?)",
        [username, hashedPassword],
        (err) => {
          if (err) {
            console.log("Admin insert error:", err);
            return;
          }

          console.log("Default admin created: admin / admin123");
        }
      );

    }
  );
};



app.get("/api/books", verifyToken, (req, res) => {
  db.query(
    "SELECT * FROM books ORDER BY id DESC",
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result);
    }
  );
});

app.get("/api/books/:id", verifyToken, (req, res) => {
  db.query(
    "SELECT * FROM books WHERE id = ?",
    [req.params.id],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result[0]);
    }
  );
});

app.post("/api/books", verifyToken, (req, res) => {
  const { title, author, category, available_copies } = req.body;

  const sql = `
    INSERT INTO books(title,author,category,available_copies)
    VALUES(?,?,?,?)
  `;

  db.query(
    sql,
    [title, author, category, available_copies],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Book Added Successfully" });
    }
  );
});

app.put("/api/books/:id", verifyToken, (req, res) => {
  const { title, author, category, available_copies } = req.body;

  const sql = `
    UPDATE books
    SET title=?, author=?, category=?, available_copies=?
    WHERE id=?
  `;

  db.query(
    sql,
    [title, author, category, available_copies, req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Book Updated Successfully" });
    }
  );
});

app.delete("/api/books/:id", verifyToken, (req, res) => {
  db.query(
    "DELETE FROM books WHERE id=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Book Deleted Successfully" });
    }
  );
});

app.get("/api/members", verifyToken, (req, res) => {
  db.query(
    "SELECT * FROM members ORDER BY id DESC",
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result);
    }
  );
});

app.post("/api/members", verifyToken, (req, res) => {
  const { name, email, phone } = req.body;

  db.query(
    "INSERT INTO members(name,email,phone) VALUES(?,?,?)",
    [name, email, phone],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Member Added Successfully" });
    }
  );
});

app.put("/api/members/:id", verifyToken, (req, res) => {
  const { name, email, phone } = req.body;

  db.query(
    "UPDATE members SET name=?,email=?,phone=? WHERE id=?",
    [name, email, phone, req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Member Updated Successfully" });
    }
  );
});

app.delete("/api/members/:id", verifyToken, (req, res) => {
  db.query(
    "DELETE FROM members WHERE id=?",
    [req.params.id],
    (err) => {
      if (err) return res.status(500).json(err);
      res.json({ message: "Member Deleted Successfully" });
    }
  );
});

app.get("/api/dropdowns/books", verifyToken, (req, res) => {
  db.query(
    "SELECT id,title FROM books ORDER BY title",
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result);
    }
  );
});

app.get("/api/dropdowns/members", verifyToken, (req, res) => {
  db.query(
    "SELECT id,name FROM members ORDER BY name",
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result);
    }
  );
});

app.post("/api/borrowings", verifyToken, (req, res) => {
  const {
    book_id,
    member_id,
    borrow_date,
    return_date
  } = req.body;

  if (new Date(return_date) < new Date(borrow_date)) {
    return res.status(400).json({
      message: "Return date must be after borrow date"
    });
  }

  db.query(
    "SELECT * FROM books WHERE id=?",
    [book_id],
    (err, result) => {
      if (err) return res.status(500).json(err);

      if (result.length === 0) {
        return res.status(404).json({
          message: "Book Not Found"
        });
      }

      if (result[0].available_copies <= 0) {
        return res.status(400).json({
          message: "No Available Copies"
        });
      }

      db.query(
        `INSERT INTO borrowings(book_id,member_id,borrow_date,return_date)
         VALUES(?,?,?,?)`,
        [book_id, member_id, borrow_date, return_date],
        (err) => {
          if (err) return res.status(500).json(err);

          db.query(
            `UPDATE books
             SET available_copies=available_copies-1
             WHERE id=?`,
            [book_id],
            (err) => {
              if (err) return res.status(500).json(err);

              res.json({
                message: "Book Borrowed Successfully"
              });
            }
          );
        }
      );
    }
  );
});

app.get("/api/borrowings", verifyToken, (req, res) => {
  const sql = `
    SELECT
      borrowings.id,
      books.title,
      members.name,
      borrowings.borrow_date,
      borrowings.return_date
    FROM borrowings
    INNER JOIN books ON borrowings.book_id=books.id
    INNER JOIN members ON borrowings.member_id=members.id
    ORDER BY borrowings.id DESC
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

app.delete("/api/borrowings/:id", verifyToken, (req, res) => {
  db.query(
    "SELECT * FROM borrowings WHERE id=?",
    [req.params.id],
    (err, result) => {
      if (err) return res.status(500).json(err);

      if (result.length === 0) {
        return res.status(404).json({
          message: "Borrowing Not Found"
        });
      }

      const bookId = result[0].book_id;

      db.query(
        "DELETE FROM borrowings WHERE id=?",
        [req.params.id],
        (err) => {
          if (err) return res.status(500).json(err);

          db.query(
            `UPDATE books
             SET available_copies=available_copies+1
             WHERE id=?`,
            [bookId],
            (err) => {
              if (err) return res.status(500).json(err);

              res.json({
                message: "Book Returned Successfully"
              });
            }
          );
        }
      );
    }
  );
});

app.get("/api/dashboard", verifyToken, (req, res) => {
  const dashboard = {};

  db.query(
    "SELECT COUNT(*) AS totalBooks FROM books",
    (err, books) => {
      if (err) return res.status(500).json(err);

      dashboard.totalBooks = books[0].totalBooks;

      db.query(
        "SELECT COUNT(*) AS totalMembers FROM members",
        (err, members) => {
          if (err) return res.status(500).json(err);

          dashboard.totalMembers = members[0].totalMembers;

          db.query(
            "SELECT COUNT(*) AS totalBorrowings FROM borrowings",
            (err, borrowings) => {
              if (err) return res.status(500).json(err);

              dashboard.totalBorrowings =
                borrowings[0].totalBorrowings;

              res.json(dashboard);
            }
          );
        }
      );
    }
  );
});

app.get("/api/dashboard/recent-borrowings", verifyToken, (req, res) => {
  const sql = `
    SELECT
      books.title,
      members.name,
      borrowings.borrow_date,
      borrowings.return_date
    FROM borrowings
    INNER JOIN books ON books.id=borrowings.book_id
    INNER JOIN members ON members.id=borrowings.member_id
    ORDER BY borrowings.id DESC
    LIMIT 5
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

app.get("/api/reports/book/:bookId", verifyToken, (req, res) => {
  const sql = `
    SELECT
      books.title,
      members.name,
      members.email,
      borrowings.borrow_date,
      borrowings.return_date
    FROM borrowings
    INNER JOIN books ON books.id=borrowings.book_id
    INNER JOIN members ON members.id=borrowings.member_id
    WHERE books.id=?
  `;

  db.query(
    sql,
    [req.params.bookId],
    (err, result) => {
      if (err) return res.status(500).json(err);
      res.json(result);
    }
  );
});

app.get("/api/reports/summary", verifyToken, (req, res) => {
  const sql = `
    SELECT
      books.id,
      books.title,
      COUNT(borrowings.id) AS total_borrowings
    FROM books
    LEFT JOIN borrowings
    ON books.id=borrowings.book_id
    GROUP BY books.id, books.title
    ORDER BY total_borrowings DESC
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json(err);
    res.json(result);
  });
});

app.listen(process.env.PORT, () => {
  console.log(`Server Running On Port ${process.env.PORT}`);
  createDefaultAdmin();
});