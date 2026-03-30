const config = require("../config");             // подключаем настройки 
const AppError = require("../utils/apperror");   // подключаем класс для создания ошибок

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;     
    
    if (!authHeader || !authHeader.startsWith("Basic")) {
        return next(new AppError("Требуется авторизация (Basic Auth)", 401));    // если нет - выдаем ошибку 401
    }

    const base64Credentials = authHeader.split(" ")[1];       // вырезаем закодированную часть (после "Basic ")
    
    const credentials = Buffer.from(base64Credentials, "base64").toString(     // расшифровываем из base64 в обычный текст
        "ascii",
    );
    const [username, password] = credentials.split(":");   // разделяем на логин и пароль (они идут через двоеточие)

    // проверяем, правильные ли логин и пароль
    if (       
        username === config.ADMIN_CREDENTIALS.username &&
        password === config.ADMIN_CREDENTIALS.password
    ) {
        next();      // если всё верно - пропускаем запрос дальше
    } else {            // если логин или пароль не совпадают - выдаем ошибку
        return next(new AppError("Неверные учетные данные", 401));
    }
};

module.exports = authMiddleware;     // экспортируем, чтобы использовать в других файлах