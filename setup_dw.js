const Database = require('better-sqlite3');
const db = new Database('robotic_dw.db', { verbose: console.log });

function createDW() {
  db.exec(`
    DROP TABLE IF EXISTS dim_customer;
    DROP TABLE IF EXISTS dim_employee;
    DROP TABLE IF EXISTS dim_product;
    DROP TABLE IF EXISTS dim_date;
    DROP TABLE IF EXISTS fact_sales;

    CREATE TABLE dim_customer (
      customer_key INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id_source INT,
      name TEXT,
      city TEXT
    );

    CREATE TABLE dim_employee (
      employee_key INTEGER PRIMARY KEY AUTOINCREMENT,
      employee_id_source INT,
      name TEXT,
      role TEXT
    );

    CREATE TABLE dim_product (
      product_key INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id_source INT,
      name TEXT,
      category TEXT
    );

    CREATE TABLE dim_date (
      date_key INT PRIMARY KEY,
      full_date TEXT,
      day_of_week TEXT,
      month_name TEXT,
      quarter INT,
      year INT
    );

    CREATE TABLE fact_sales (
      sales_id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_key INT,
      employee_key INT,
      product_key INT,
      date_key INT,
      quantity INT,
      revenue REAL
    );
  `);
  console.log("Done");
}

createDW();
