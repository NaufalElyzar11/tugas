const Database = require('better-sqlite3');

const oltp = new Database('robotic_oltp.db', { verbose: console.log });
const dw = new Database('robotic_dw.db', { verbose: console.log });

function runETL() {
  console.log("=== ETL Process Started ===");

  dw.exec(`
    DELETE FROM dim_customer;
    DELETE FROM dim_employee;
    DELETE FROM dim_product;
    DELETE FROM dim_date;
    DELETE FROM fact_sales;
  `);

  const customers = oltp.prepare("SELECT * FROM customer").all();
  const employees = oltp.prepare("SELECT * FROM employee").all();
  const products = oltp.prepare("SELECT * FROM product").all();
  const transactions = oltp.prepare("SELECT * FROM sales_transaction").all();
  const details = oltp.prepare("SELECT * FROM sales_detail").all();

  const insertCustomer = dw.prepare(
    "INSERT INTO dim_customer (customer_id_source, name, city) VALUES (?, ?, ?)"
  );
  customers.forEach(c => insertCustomer.run(c.customer_id, c.name, c.city));

  const insertEmployee = dw.prepare(
    "INSERT INTO dim_employee (employee_id_source, name, role) VALUES (?, ?, ?)"
  );
  employees.forEach(e => insertEmployee.run(e.employee_id, e.name, e.role));

  const insertProduct = dw.prepare(
    "INSERT INTO dim_product (product_id_source, name, category) VALUES (?, ?, ?)"
  );
  products.forEach(p => insertProduct.run(p.product_id, p.name, p.category));

  const insertDate = dw.prepare(
    "INSERT OR IGNORE INTO dim_date (date_key, full_date, day_of_week, month_name, quarter, year) VALUES (?, ?, ?, ?, ?, ?)"
  );
  transactions.forEach(t => {
    const d = new Date(t.date);
    const key = parseInt(d.toISOString().slice(0,10).replace(/-/g,"")); 
    const day = d.toLocaleDateString("en-US", { weekday: 'long' });
    const month = d.toLocaleDateString("en-US", { month: 'long' });
    const quarter = Math.floor((d.getMonth() + 3) / 3);
    const year = d.getFullYear();

    insertDate.run(key, t.date, day, month, quarter, year);
  });

  const insertFact = dw.prepare(
    "INSERT INTO fact_sales (customer_key, employee_key, product_key, date_key, quantity, revenue) VALUES (?, ?, ?, ?, ?, ?)"
  );

  details.forEach(dtl => {
    const trx = transactions.find(t => t.transaction_id === dtl.transaction_id);

    const custKey = dw.prepare("SELECT customer_key FROM dim_customer WHERE customer_id_source=?")
      .get(trx.customer_id).customer_key;
    const empKey = dw.prepare("SELECT employee_key FROM dim_employee WHERE employee_id_source=?")
      .get(trx.employee_id).employee_key;
    const prodKey = dw.prepare("SELECT product_key FROM dim_product WHERE product_id_source=?")
      .get(dtl.product_id).product_key;
    const dateKey = parseInt(new Date(trx.date).toISOString().slice(0,10).replace(/-/g,""));

    const revenue = dtl.quantity * dtl.price_at_sale;

    insertFact.run(custKey, empKey, prodKey, dateKey, dtl.quantity, revenue);
  });

  console.log("=== ETL Process Completed ===");
}

runETL();
