const express = require("express");    
const router = express.Router();         // создаем отдельный роутер для маршрутов клиентов

const customerController = require("../controllers/customercontroller"); // подключаем обработчики запросов
const auth = require("../middleware/auth"); // подключаем проверку авторизации
const { createCustomer, updateCustomer } = require("../validators/customers"); // подключаем правила проверки данных

router.get("/", customerController.getAllCustomers);    // GET запрос - получить всех клиентов
router.get("/:id", customerController.getCustomerById); // GET запрос - получить одного клиента по ID

router.post("/", auth, ...createCustomer, customerController.createCustomer);    // POST запрос - создать клиента (только для админа)

router.put("/:id", auth, ...updateCustomer, customerController.updateCustomer);  // PUT запрос - обновить клиента (только для админа)

router.delete( // DELETE запрос - удалить клиента 
    "/:id",
    auth,
    customerController.deleteCustomer,
);

module.exports = router;    