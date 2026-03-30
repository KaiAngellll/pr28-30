const customerService = require("./../services/customerservice"); // подключаем сервис для работы с клиентами
const AppError = require("../utils/apperror");                    // подключаем класс для создания ошибок

// получить список всех клиентов 
exports.getAllCustomers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;                    
    const limit = Math.min(parseInt(req.query.limit) || 10, 20);   
    const email = req.query.email ? req.query.email.trim() : null;  

    const customers = await customerService.getAll({
      page,
      limit,
      email
    });

    res.status(200).json(customers); // отправляем список клиентов
  } catch (err) {
    next(err); // если ошибка, передаем обработчику ошибок
  }
};

// получить одного клиента по ID
exports.getCustomerById = async (req, res, next) => {
  try {
    const { id } = req.params; // берем ID из адреса

    const customer = await customerService.getById(id); // ищем клиента

    if (!customer) {
      throw new AppError("Клиент не найден", 404); // если не нашли - ошибка
    }

    res.status(200).json(customer); // отправляем клиента
  } catch (err) {
    next(err);
  }
};

// создать нового клиента
exports.createCustomer = async (req, res, next) => {
  try {
    const newCustomer = await customerService.create(req.body); // создаем клиента из данных в теле запроса
    res.status(201).json(newCustomer); 

  } catch (err) {
    next(err);
  }
};

// обновить данные клиента
exports.updateCustomer = async (req, res, next) => {
  try {
    const { id } = req.params; // берем ID из адреса
    const updated = await customerService.update(id, req.body); // обновляем клиента
    res.status(200).json(updated); // отправляем обновленного клиента

  } catch (err) {
    next(err);
  }
};

// удалить клиента
exports.deleteCustomer = async (req, res, next) => {
  try {
    const { id } = req.params; // берем ID из адреса
    await customerService.delete(id); // удаляем клиента
    res.status(204).send(); 
  } catch (err) {
    next(err);
  }
};

module.exports = exports; 