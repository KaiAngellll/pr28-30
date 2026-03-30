class AppError extends Error {
    constructor(message, statusCode) {       // сообщение об ошибке и код статуса
        super(message);                  // вызываем родительский класс Error
        this.statusCode = statusCode;    // запоминаем код ошибки (404, 500 и т.д.)
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';  // если код 4xx - это "fail", если 5xx - "error"
        this.isOperational = true;       // помечаем, что это наша ожидаемая ошибка, а не системная

        Error.captureStackTrace(this, this.constructor);      // сохраняем место, где произошла ошибка 
    }
}

module.exports = AppError;      