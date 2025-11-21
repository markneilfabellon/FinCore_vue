import mysql from 'mysql2/promise';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

async function migrateData() {
  try {
    // Create connection
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: 'project_vue_db',
      port: process.env.DB_PORT || 3306
    });

    // Read data from db.json
    const data = JSON.parse(fs.readFileSync('./db.json', 'utf8'));

    // Clear existing data
    await connection.execute('DELETE FROM notifications');
    await connection.execute('DELETE FROM inventory');
    await connection.execute('DELETE FROM expenses');
    await connection.execute('DELETE FROM sales');
    await connection.execute('DELETE FROM users');

    // Insert users
    for (const user of data.users || []) {
      await connection.execute(
        'INSERT INTO users (id, name, email, role) VALUES (?, ?, ?, ?)',
        [user.id, user.username || user.name || '', user.email || '', user.role || 'Staff']
      );
    }

    // Insert sales
    for (const sale of data.sales || []) {
      await connection.execute(
        'INSERT INTO sales (id, product, quantity, price, date) VALUES (?, ?, ?, ?, ?)',
        [sale.id, sale.product || sale.category || 'Unknown', sale.quantity || 1, sale.amount || sale.price || 0, sale.date || new Date().toISOString().split('T')[0]]
      );
    }

    // Insert expenses
    for (const expense of data.expenses || []) {
      await connection.execute(
        'INSERT INTO expenses (id, description, amount, date) VALUES (?, ?, ?, ?)',
        [expense.id, expense.description || expense.category || '', expense.amount || 0, expense.date || new Date().toISOString().split('T')[0]]
      );
    }

    // Insert inventory
    for (const item of data.inventory || []) {
      await connection.execute(
        'INSERT INTO inventory (id, name, quantity, price) VALUES (?, ?, ?, ?)',
        [item.id, item.name || '', item.quantity || 0, item.price || 0]
      );
    }

    // Insert notifications
    for (const notification of data.notifications || []) {
      await connection.execute(
        'INSERT INTO notifications (id, message, type, date) VALUES (?, ?, ?, ?)',
        [notification.id, notification.message || '', notification.type || 'info', notification.date || new Date().toISOString().split('T')[0]]
      );
    }

    console.log('Data migration completed successfully');
    await connection.end();
  } catch (error) {
    console.error('Error migrating data:', error);
  }
}

migrateData();
