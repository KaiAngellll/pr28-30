const { body, param, query } = require("express-validator"); // инструменты для проверки входящих данных
const config = require("../config"); // подключаем настройки

// правила проверки для создания нового заказа
const createOrder = [
    body("customerId")
      .isInt({ min: 1 })
      .withMessage("customerId должен быть положительным целым числом"),
    
    body("pvzId")
      .isInt({ min: 1 })
      .withMessage("pvzId должен быть положительным целым числом"),
    
    body("status")
      .optional() // можно не указывать, будет статус по умолчанию
      .isIn(config.ORDER_STATUSES)
      .withMessage(
        `Статус должен быть одним из: ${config.ORDER_STATUSES.join(", ")}`
      ),
    
    body("items")
      .isArray({ min: 1 })
      .withMessage("items должен быть непустым массивом"), // товары в заказе
    
    body("items.*.productName")
      .trim() 
      .notEmpty()
      .withMessage("Название товара обязательно"),
    
    body("items.*.quantity")
      .isInt({ min: 1 })
      .withMessage("Количество должно быть ≥ 1"),
    
    body("items.*.price")
      .isFloat({ min: 0 })
      .withMessage("Цена должна быть ≥ 0"),
];

// правила проверки для обновления заказа
const updateOrder = [
    body("status")
      .optional() // можно обновить только статус
      .isIn(config.ORDER_STATUSES)
      .withMessage(
        `Статус должен быть одним из: ${config.ORDER_STATUSES.join(", ")}`
      ),
    
    body("pvzId")
      .optional() // можно сменить пункт выдачи
      .isInt({ min: 1 })
      .withMessage("pvzId должен быть положительным целым числом"),
    
    param("id") // проверяем ID в адресе запроса
      .isInt({ min: 1 })
      .withMessage("ID заказа должен быть положительным целым числом"),
];

// правила проверки для GET запроса 
const getAllOrdersQuery = [
    query("page")
      .optional() 
      .isInt({ min: 1 })
      .withMessage("page должен быть ≥ 1"),
    
    query("limit")
      .optional() 
      .isInt({ min: 1, max: 20 })
      .withMessage("limit должен быть от 1 до 20"),
    
    query("status").optional().isIn(config.ORDER_STATUSES), // фильтр по статусу
    
    query("pvzId").optional().isInt({ min: 1 }), // фильтр по пункту выдачи
];

module.exports = {
    createOrder,
    updateOrder,
    getAllOrdersQuery,
};