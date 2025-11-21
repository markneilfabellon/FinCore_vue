import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

async function initDatabase() {
  try {
    // Create connection without specifying database
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT
    });

    // Create database if it doesn't exist
    await connection.execute('CREATE DATABASE IF NOT EXISTS project_vue_db');
    console.log('Database created or already exists');

    // Use the database
    await connection.query('USE project_vue_db');

    // Create tables
    const tables = [
      `CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255),
        email VARCHAR(255),
        role VARCHAR(255)
      )`,
      `CREATE TABLE IF NOT EXISTS sales (
        id VARCHAR(255) PRIMARY KEY,
        product VARCHAR(255),
        quantity INT,
        price DECIMAL(10,2),
        date DATE
      )`,
      `CREATE TABLE IF NOT EXISTS expenses (
        id VARCHAR(255) PRIMARY KEY,
        description TEXT,
        amount DECIMAL(10,2),
        date DATE
      )`,
      `CREATE TABLE IF NOT EXISTS inventory (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255),
        quantity INT,
        price DECIMAL(10,2)
      )`,
      `CREATE TABLE IF NOT EXISTS notifications (
        id VARCHAR(255) PRIMARY KEY,
        message TEXT,
        type VARCHAR(255),
        date DATE
      )`
    ];

    for (const table of tables) {
      await connection.execute(table);
    }

    console.log('All tables created successfully');
    await connection.end();
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

initDatabase();
