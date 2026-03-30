const orderService = require("../services/orderservice");    // подключаем сервис для работы с заказами
const AppError = require("../utils/apperror");               // подключаем класс для создания ошибок

// получить список всех заказов 
exports.getAllOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;                    // номер страницы (по умолчанию 1)
    const limit = Math.min(parseInt(req.query.limit) || 10, 20);   // сколько записей на странице (максимум 20)
    const status = req.query.status || null;                       // фильтр по статусу
    const pvId = req.query.pvId ? parseInt(req.query.pvId) : null; // фильтр по ПВЗ

    const orders = await orderService.getAll({ page, limit, status, pvId }); // получаем заказы

    res.status(200).json(orders); // отправляем результат
  } catch (err) {
    next(err); // если ошибка, передаем обработчику ошибок
  }
};

// получить один заказ по ID
exports.getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params; // берем ID из адреса
    const order = await orderService.getById(id); // ищем заказ

    if (!order) throw new AppError("Заказ не найден", 404); // если не нашли - ошибка

    res.status(200).json(order); // отправляем заказ
    } catch (err) {
      next(err);
    }
};

// создать новый заказ
exports.createOrder = async (req, res, next) => {
  try {
    const order = await orderService.create(req.body); 
    res.status(201).json(order); 
    } catch (err) {
      next(err);
    }
};

// обновить существующий заказ
exports.updateOrder = async (req, res, next) => {
  try {
    const { id } = req.params; // берем ID из адреса
    const updated = await orderService.update(id, req.body); // обновляем заказ
    res.status(200).json(updated); // отправляем обновленный заказ
    } catch (err) {
      next(err);
    }
};

// удалить заказ
exports.deleteOrder = async (req, res, next) => {
  try {
    const { id } = req.params; // берем ID из адреса
    await orderService.delete(id); // удаляем заказ
    res.status(204).send(); // отправляем ответ без содержимого (код 204 - нет содержимого)
  } catch (err) {
    next(err);
  }
};

// получить статистику по заказам
exports.getStats = async (req, res, next) => {
  try {
    const stats = await orderService.getStats(); // получаем статистику
    res.status(200).json(stats); 
  } catch (err) {
    next(err);
  }
};

module.exports = exports; 