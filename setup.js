const Database = require('better-sqlite3');
const db = new Database('robotic_oltp.db', { verbose: console.log });

function createSchema() {
  db.exec(`
    PRAGMA foreign_keys=OFF;
    BEGIN TRANSACTION;

    DROP TABLE IF EXISTS customer;
    DROP TABLE IF EXISTS employee;
    DROP TABLE IF EXISTS supplier;
    DROP TABLE IF EXISTS product;
    DROP TABLE IF EXISTS sales_transaction;
    DROP TABLE IF EXISTS sales_detail;

    CREATE TABLE customer (
      customer_id INTEGER PRIMARY KEY,
      name TEXT,
      city TEXT
    );

    CREATE TABLE employee (
      employee_id INTEGER PRIMARY KEY,
      name TEXT,
      role TEXT
    );

    CREATE TABLE supplier (
      supplier_id INTEGER PRIMARY KEY,
      name TEXT,
      city TEXT
    );

    CREATE TABLE product (
      product_id INTEGER PRIMARY KEY,
      name TEXT,
      category TEXT,
      price REAL,
      stock_quantity INT
    );

    CREATE TABLE sales_transaction (
      transaction_id INTEGER PRIMARY KEY,
      customer_id INT,
      employee_id INT,
      date TEXT,
      total_amount REAL,
      FOREIGN KEY(customer_id) REFERENCES customer(customer_id),
      FOREIGN KEY(employee_id) REFERENCES employee(employee_id)
    );

    CREATE TABLE sales_detail (
      detail_id INTEGER PRIMARY KEY,
      transaction_id INT,
      product_id INT,
      quantity INT,
      price_at_sale REAL,
      FOREIGN KEY(transaction_id) REFERENCES sales_transaction(transaction_id),
      FOREIGN KEY(product_id) REFERENCES product(product_id)
    );

    COMMIT;
    PRAGMA foreign_keys=ON;
  `);
  console.log("Done");
}

function insertMockData() {
  const insertCustomer = db.prepare("INSERT INTO customer VALUES (?, ?, ?)");
  const insertEmployee = db.prepare("INSERT INTO employee VALUES (?, ?, ?)");
  const insertSupplier = db.prepare("INSERT INTO supplier VALUES (?, ?, ?)");
  const insertProduct = db.prepare("INSERT INTO product VALUES (?, ?, ?, ?, ?)");
  const insertTransaction = db.prepare("INSERT INTO sales_transaction VALUES (?, ?, ?, ?, ?)");
  const insertDetail = db.prepare("INSERT INTO sales_detail VALUES (?, ?, ?, ?, ?)");

  db.transaction(() => {
    insertCustomer.run(1, 'Nopal', 'Banjarmasin');
    insertCustomer.run(2, 'Fridho', 'Batu Licin');

    insertEmployee.run(1, 'Yos', 'Kasir');
    insertEmployee.run(2, 'Rara', 'Teknisi');

    insertSupplier.run(1, 'PT Robotika Jaya Jaya Jaya', 'Banjarbaru');
    insertSupplier.run(2, 'PT Mekatronik Nusantara', 'Banjar');

    insertProduct.run(1, 'Arduino Uno', 'Microcontroller', 150000, 50);
    insertProduct.run(2, 'Sensor Ultrasonik HC-SR04', 'Sensor', 25000, 100);
    insertProduct.run(3, 'Motor Servo SG90', 'Actuator', 30000, 200);

    insertTransaction.run(1, 1, 1, '2025-10-06', 205000);
    insertDetail.run(1, 1, 1, 1, 150000); 
    insertDetail.run(2, 1, 2, 2, 25000);  
    insertDetail.run(3, 1, 3, 1, 30000);  
  })();

  console.log("Data done");
}

createSchema();
insertMockData();
