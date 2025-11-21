import express from 'express';
import cors from 'cors';
import pool from './db.js';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Helper function to generate unique IDs
function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

// Routes for users
app.get('/users', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM users');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/users/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (rows.length > 0) {
      res.json(rows[0]);
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/users', async (req, res) => {
  try {
    const newUser = { ...req.body, id: generateId() };
    await pool.execute('INSERT INTO users (id, name, email, role) VALUES (?, ?, ?, ?)', [newUser.id, newUser.name, newUser.email, newUser.role]);
    res.status(201).json(newUser);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/users/:id', async (req, res) => {
  try {
    const [result] = await pool.execute('UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?', [req.body.name, req.body.email, req.body.role, req.params.id]);
    if (result.affectedRows > 0) {
      res.json({ ...req.body, id: req.params.id });
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/users/:id', async (req, res) => {
  try {
    const [result] = await pool.execute('DELETE FROM users WHERE id = ?', [req.params.id]);
    if (result.affectedRows > 0) {
      res.json({ message: 'User deleted' });
    } else {
      res.status(404).json({ error: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Routes for sales
app.get('/sales', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM sales');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/sales/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM sales WHERE id = ?', [req.params.id]);
    if (rows.length > 0) {
      res.json(rows[0]);
    } else {
      res.status(404).json({ error: 'Sale not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/sales', async (req, res) => {
  try {
    const newSale = { ...req.body, id: req.body.id || generateId() };
    await pool.execute('INSERT INTO sales (id, product, quantity, price, date) VALUES (?, ?, ?, ?, ?)', [newSale.id, newSale.product, newSale.quantity, newSale.price, newSale.date]);
    res.status(201).json(newSale);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/sales/:id', async (req, res) => {
  try {
    const [result] = await pool.execute('UPDATE sales SET product = ?, quantity = ?, price = ?, date = ? WHERE id = ?', [req.body.product, req.body.quantity, req.body.price, req.body.date, req.params.id]);
    if (result.affectedRows > 0) {
      res.json({ ...req.body, id: req.params.id });
    } else {
      res.status(404).json({ error: 'Sale not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/sales/:id', async (req, res) => {
  try {
    const [result] = await pool.execute('DELETE FROM sales WHERE id = ?', [req.params.id]);
    if (result.affectedRows > 0) {
      res.json({ message: 'Sale deleted' });
    } else {
      res.status(404).json({ error: 'Sale not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Routes for expenses
app.get('/expenses', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM expenses');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/expenses/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM expenses WHERE id = ?', [req.params.id]);
    if (rows.length > 0) {
      res.json(rows[0]);
    } else {
      res.status(404).json({ error: 'Expense not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/expenses', async (req, res) => {
  try {
    const newExpense = { ...req.body, id: req.body.id || generateId() };
    await pool.execute('INSERT INTO expenses (id, description, amount, date) VALUES (?, ?, ?, ?)', [newExpense.id, newExpense.description, newExpense.amount, newExpense.date]);
    res.status(201).json(newExpense);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/expenses/:id', async (req, res) => {
  try {
    const [result] = await pool.execute('UPDATE expenses SET description = ?, amount = ?, date = ? WHERE id = ?', [req.body.description, req.body.amount, req.body.date, req.params.id]);
    if (result.affectedRows > 0) {
      res.json({ ...req.body, id: req.params.id });
    } else {
      res.status(404).json({ error: 'Expense not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/expenses/:id', async (req, res) => {
  try {
    const [result] = await pool.execute('DELETE FROM expenses WHERE id = ?', [req.params.id]);
    if (result.affectedRows > 0) {
      res.json({ message: 'Expense deleted' });
    } else {
      res.status(404).json({ error: 'Expense not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Routes for inventory
app.get('/inventory', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM inventory');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/inventory/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM inventory WHERE id = ?', [req.params.id]);
    if (rows.length > 0) {
      res.json(rows[0]);
    } else {
      res.status(404).json({ error: 'Inventory item not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/inventory', async (req, res) => {
  try {
    const newItem = { ...req.body, id: req.body.id || generateId() };
    await pool.execute('INSERT INTO inventory (id, name, quantity, price) VALUES (?, ?, ?, ?)', [newItem.id, newItem.name, newItem.quantity, newItem.price]);
    res.status(201).json(newItem);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/inventory/:id', async (req, res) => {
  try {
    const [result] = await pool.execute('UPDATE inventory SET name = ?, quantity = ?, price = ? WHERE id = ?', [req.body.name, req.body.quantity, req.body.price, req.params.id]);
    if (result.affectedRows > 0) {
      res.json({ ...req.body, id: req.params.id });
    } else {
      res.status(404).json({ error: 'Inventory item not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/inventory/:id', async (req, res) => {
  try {
    const [result] = await pool.execute('DELETE FROM inventory WHERE id = ?', [req.params.id]);
    if (result.affectedRows > 0) {
      res.json({ message: 'Inventory item deleted' });
    } else {
      res.status(404).json({ error: 'Inventory item not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Routes for notifications
app.get('/notifications', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM notifications');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/notifications/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM notifications WHERE id = ?', [req.params.id]);
    if (rows.length > 0) {
      res.json(rows[0]);
    } else {
      res.status(404).json({ error: 'Notification not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/notifications', async (req, res) => {
  try {
    const newNotification = { ...req.body, id: req.body.id || generateId() };
    await pool.execute('INSERT INTO notifications (id, message, type, date) VALUES (?, ?, ?, ?)', [newNotification.id, newNotification.message, newNotification.type, newNotification.date]);
    res.status(201).json(newNotification);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/notifications/:id', async (req, res) => {
  try {
    const [result] = await pool.execute('UPDATE notifications SET message = ?, type = ?, date = ? WHERE id = ?', [req.body.message, req.body.type, req.body.date, req.params.id]);
    if (result.affectedRows > 0) {
      res.json({ ...req.body, id: req.params.id });
    } else {
      res.status(404).json({ error: 'Notification not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/notifications/:id', async (req, res) => {
  try {
    const [result] = await pool.execute('DELETE FROM notifications WHERE id = ?', [req.params.id]);
    if (result.affectedRows > 0) {
      res.json({ message: 'Notification deleted' });
    } else {
      res.status(404).json({ error: 'Notification not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

