const db = require("../db/db");
const AppError = require("../utils/apperror");

// получаем список заказов с пагинацией и фильтрами
exports.getAll = ({ page = 1, limit = 10, status = null, pvzId = null }) => {
  const offset = (page - 1) * limit; 
  let query = `
    SELECT o.id, o.customerId, o.totalPrice, o.status, o.pvzId, o.createdAt,
           c.name AS customerName, p.address AS pvzAddress, p.city AS pvzCity
    FROM orders o
    JOIN customers c ON o.customerId = c.id
    JOIN pvz p ON o.pvzId = p.id
  `;
  const params = [];

  // добавляем условия фильтрации, если они указаны
  const conditions = [];
  if (status) {
    conditions.push("o.status = ?");
    params.push(status);
  }

  if (pvzId) {
    conditions.push("o.pvzId = ?");
    params.push(pvzId);
  }

  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ");
  } 

  query += " ORDER BY o.createdAt DESC LIMIT ? OFFSET ?";
  params.push(limit, offset);

  return db.prepare(query).all(...params);
};

// получаем заказ по ID вместе с его товарами
exports.getById = (id) => {
  const order = db
    .prepare(
        `
    SELECT o.*, c.name AS customerName, p.address AS pvzAddress, p.city AS pvzCity
    FROM orders o
    JOIN customers c ON o.customerId = c.id
    JOIN pvz p ON o.pvzId = p.id
    WHERE o.id = ?
  `,
    )
    .get(id);

  if (!order) return null; // если заказ не найден

  // потом получаем список товаров в этом заказе
  const items = db
    .prepare(
      `
    SELECT productName, quantity, price
    FROM order_items
    WHERE orderId = ?
  `,
    )
    .all(id);

  return { ...order, items }; // объединяем заказ с товарами
};

/**
 * @param {Object} data
 * @param {number} data.customerId - ID клиента
 * @param {number} data.pvzId - ID пункта выдачи
 * @param {string} data.status - статус заказа
 * @param {Array} data.items - список товаров
 */

exports.create = (data) => {
  const { customerId, pvzId, status = "new", items = [] } = data;

  // проверяем, что в заказе есть хоть один товар
  if (!items.length) {
    throw new AppError("Заказ должен содержать хотя бы один товар", 400);
  }
  
  // проверяем, существует ли клиент
  const customerExists = db
    .prepare("SELECT 1 FROM customers WHERE id = ?")
    .get(customerId);
  if (!customerExists) throw new AppError("Клиент не найден", 404);
  
  // проверяем, существует ли ПВЗ
  const pvzExists = db.prepare("SELECT 1 FROM pvz WHERE id = ?").get(pvzId);
  if (!pvzExists) throw new AppError("ПВЗ не найден", 404);

  // считаем общую сумму заказа (количество * цена)
  const totalPrice = items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0,
  );

  // создаем заказ и товары в одной транзакции (чтобы всё сохранилось или ничего)
  return db.transaction(() => {
    // 1. Создаём заказ
    const orderStmt = db.prepare(`
        INSERT INTO orders (customerId, totalPrice, status, pvzId)
        VALUES (?, ?, ?, ?)
        `);
    const orderInfo = orderStmt.run(customerId, totalPrice, status, pvzId);
    const orderId = orderInfo.lastInsertRowid;

    // 2. Добавляем позиции (товары) в заказ
    const itemStmt = db.prepare(`
        INSERT INTO order_items (orderId, productName, quantity, price)
        VALUES (?, ?, ?, ?)
    `);

    items.forEach((item) => {
      itemStmt.run(orderId, item.productName, item.quantity, item.price);
    });

    // возвращаем созданный заказ с товарами
    return exports.getById(orderId);
  })();
};

exports.update = (id, data) => {
  const { status, pvzId } = data;

  const updates = []; 
  const params = []; 

  if (status) {
    updates.push("status = ?");
    params.push(status);
  }

  if (pvzId) {
    updates.push("pvzId = ?");
    params.push(pvzId);
  }

  if (!updates.length) { // если ничего не передали для обновления
    throw new AppError("Не указаны поля для обновления", 400);
  }

  params.push(id);

  const stmt = db.prepare(`
    UPDATE orders
    SET ${updates.join(", ")}
    WHERE id = ?
    `);

  const info = stmt.run(...params);

  if (info.changes === 0) { // если заказ не найден
    throw new AppError("Заказ не найден", 404);
  }

  return exports.getById(id);
};

// удаляем заказ (только новые или отмененные)
exports.delete = (id) => {
  // проверяем статус заказа
  const order = db.prepare("SELECT status FROM orders WHERE id = ?").get(id);
  if (!order) throw new AppError("Заказ не найден", 404);

  // можно удалять только новые или отмененные заказы
  if (!["new", "canceled"].includes(order.status)) {
    throw new AppError(
      'Можно удалить только заказы с статусом "new" или "canceled"',
      409,
    );
  }

  // удаляем заказ
  db.prepare("DELETE FROM orders WHERE id = ?").run(id);
};

// собираем статистику по заказам
exports.getStats = () => {
    // сколько заказов в каждом статусе
    const ordersByStatus = db.prepare(`
      SELECT status, COUNT(*) as count
      FROM orders
      GROUP BY status
    `).all().reduce((acc, row) => ({ ...acc, [row.status]: row.count }), {});

    // общее количество заказов
    const totalOrders = db.prepare("SELECT COUNT(*) as count FROM orders").get().count;
    
    // общая выручка (сумма всех заказов)
    const totalRevenue = db.prepare("SELECT SUM(totalPrice) as sum FROM orders").get().sum || 0;

    // сколько заказов и выручка по каждому ПВЗ
    const ordersByPvz = db.prepare(`
      SELECT p.id as pvzId, p.city, p.address, COUNT(o.id) as orderCount, SUM(o.totalPrice) as revenue
      FROM pvz p
      LEFT JOIN orders o ON p.id = o.pvzId
      GROUP BY p.id
    `).all();

    // сколько уникальных клиентов сделали заказы
    const clientsWithOrders = db.prepare("SELECT COUNT(DISTINCT customerId) as count FROM orders").get().count;

    return { ordersByStatus, totalOrders, totalRevenue, ordersByPvz, clientsWithOrders };
};