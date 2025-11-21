CREATE DATABASE IF NOT EXISTS project_vue_db;
USE project_vue_db;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255),
  role VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS sales (
  id VARCHAR(255) PRIMARY KEY,
  product VARCHAR(255),
  quantity INT,
  price DECIMAL(10,2),
  date DATE
);

CREATE TABLE IF NOT EXISTS expenses (
  id VARCHAR(255) PRIMARY KEY,
  description TEXT,
  amount DECIMAL(10,2),
  date DATE
);

CREATE TABLE IF NOT EXISTS inventory (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255),
  quantity INT,
  price DECIMAL(10,2)
);

CREATE TABLE IF NOT EXISTS notifications (
  id VARCHAR(255) PRIMARY KEY,
  message TEXT,
  type VARCHAR(255),
  date DATE
);
