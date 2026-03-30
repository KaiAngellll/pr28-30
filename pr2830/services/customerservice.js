const db = require("../db/db");
const AppError = require("../utils/apperror");

/**              
 * @param {Object} options
 * @param {number} options.page - номер страницы
 * @param {number} options.limit - сколько записей на странице
 * @param {string|null} options.email - фильтр по email 
 * @returns {Array} список клиентов
 */

exports.getAll = ({ page = 1, limit = 10, email = null }) => {    
    const offset = (page - 1) * limit; // сдвиг для пагинации 

    let query = `
      SELECT id, name, email, phone, registeredAt
      FROM customers
    `;
    const params = [];

    // если указан email, добавляем фильтр
    if (email) {
    query += " WHERE email = ?";
    params.push(email.trim());
    }

    query += " ORDER BY registeredAt DESC LIMIT ? OFFSET ?"; // сортируем по дате регистрации (сначала новые)
    params.push(limit, offset);

    const stmt = db.prepare(query);
    return stmt.all(...params); // выполняем запрос и возвращаем результат
};

/**
 * @param {number|string} id           // ID клиента
 * @returns {Object|null}              // данные клиента или null, если не найден
 */

exports.getById = (id) => {    // получаем одного клиента по ID
    const stmt = db.prepare(`
      SELECT id, name, email, phone, registeredAt
      FROM customers
      WHERE id = ?
    `);
    return stmt.get(id); // возвращаем клиента или null
};

/**               
 * @param {Object} data
 * @param {string} data.name - имя клиента
 * @param {string} data.email - email клиента
 * @param {string} data.phone - телефон клиента
 * @returns {Object} созданный клиент
 * @throws AppError если email уже существует
 */

exports.create = (data) => {      // создаем нового клиента
  const { name, email, phone } = data;

  // проверяем, нет ли уже клиента с таким email
  const existing = db
    .prepare("SELECT id FROM customers WHERE email = ?")
    .get(email);
  if (existing) {
    throw new AppError("Клиент с таким email уже существует", 400);
  }

  // добавляем клиента в базу
  const insertStmt = db.prepare("INSERT INTO customers (name, email, phone) VALUES (?, ?, ?)");
  const info = insertStmt.run(name, email, phone);

  // получаем и возвращаем созданного клиента
  const newCustomer = db
    .prepare(
        `
    SELECT id, name, email, phone, registeredAt
    FROM customers
    WHERE id = ?
  `,
    )
    .get(info.lastInsertRowid);

  return newCustomer;
};

/**          
 * @param {number} id - ID клиента
 * @param {Object} data - поля для обновления
 */

exports.update = (id, data) => {        // обновляем данные клиента
  const { name, email, phone } = data;

  const updates = []; // список полей для обновления
  const params = []; // значения для этих полей

  if (name) {
    updates.push("name = ?");
    params.push(name);
  }

  // если передан email, проверяем, не занят ли он другим клиентом
  if (email) {
    const existing = db
      .prepare("SELECT id FROM customers WHERE email = ? AND id != ?")
      .get(email, id);

    if (existing) {
      throw new AppError("Клиент с таким email уже существует", 400);
    }
    updates.push("email = ?");
    params.push(email);
  }

  // если передан телефон, добавляем в обновление
  if (phone) {
    updates.push("phone = ?");
    params.push(phone);
  }

  // если нечего обновлять, выдаем ошибку
  if (!updates.length) {
    throw new AppError("Не указаны поля для обновления", 400);
  }

  params.push(id); 

  // выполняем обновление
  const stmt = db.prepare(`
    UPDATE customers
    SET ${updates.join(", ")}
    WHERE id = ?
    `);

  const info = stmt.run(...params);

  // если ничего не изменилось, значит клиент не найден
  if (info.changes === 0) {
    throw new AppError("Клиент не найден", 404);
  }

  // возвращаем обновленного клиента
  return exports.getById(id);
};

/**
 * @param {number} id - ID клиента для удаления
 */

exports.delete = (id) => {      // удаляем клиента
  // проверяем, существует ли клиент
  const customer = db.prepare("SELECT id FROM customers WHERE id = ?").get(id);
  if (!customer) {
    throw new AppError("Клиент не найден", 404);
  }

  // проверяем, есть ли у клиента заказы
  const hasOrders = db
    .prepare("SELECT 1 FROM orders WHERE customerId = ?")
    .get(id);
  if (hasOrders) {
    throw new AppError(
      "Невозможно удалить клиента с активными заказами",
      409,
    );
  } 

  // удаляем клиента
  db.prepare("DELETE FROM customers WHERE id = ?").run(id);
};