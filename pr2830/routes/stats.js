const express = require("express");     
const router = express.Router();         

const orderController = require("../controllers/ordercontroller");   // Подключаем контроллер заказов 
const auth = require("../middleware/auth");                          // Подключаем middleware для проверки аутентификации

router.get("/", auth, orderController.getStats);      // GET-маршрут для получения статистики по заказам

module.exports = router;  