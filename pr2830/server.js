const express = require("express"); // фреймворк для создания сервера и обработки запросов
const cors = require("cors");       // разрешает запросы с других сайтов (кросс-доменные)
const swaggerUi = require("swagger-ui-express");   // показывает документацию API в красивом интерфейсе

const specs = require("./swagger");         // подключаем настройки документации
const config = require("./config");         // подключаем настройки приложения 

const app = express();       // создаем приложение

app.use(cors());             // разрешаем запросы с любых сайтов
app.use(express.json());     // превращаем приходящий JSON в обычный объект

// Подключаем маршруты из папки routes
const customerRoutes = require("./routes/customers");
const orderRoutes = require("./routes/order");
const pvzRoutes = require("./routes/pvz");
const statsRoutes = require("./routes/stats");

// Настраиваем пути к разным разделам API
app.use("/customers", customerRoutes);   // все запросы на /customers обрабатывает customerRoutes
app.use("/orders", orderRoutes);         // все запросы на /orders обрабатывает orderRoutes
app.use("/pvz", pvzRoutes);              // все запросы на /pvz обрабатывает pvzRoutes
app.use("/stats", statsRoutes);          // все запросы на /stats обрабатывает statsRoutes

app.use((req, res, next) => {      // простое логирование: записываем каждый запрос в консоль
    const time = new Date().toISOString();
    console.log(`[${time}] ${req.method} ${req.url} - IP: ${req.ip}`);
    next();
});

app.use(                     
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(specs, {
        explorer: true,
        swaggerOptions: {
            persistAuthorization: true,
        },
        customSiteTitle: "API документации",
    }),
);

app.get("/", (req, res) => {       // главная страница
    res.json({
        message: "Добро пожаловать в API магазина техники!",
        docs: "/api-docs - интерактивная документация",
    });
});

app.use((err,req, res, next) => {   // обработчик ошибок
    console.error("Ошибка:", err.message);

    const status = typeof err.status === "number" ? err.status : 500;

    res.status(status).json({
        error: err.message || "Внутреняя ошибка сервера",
    });
});

const PORT = config.PORT || 3000;     

app.listen(PORT, () => {       
    console.log(`Сервер запущен на http://localhost:${PORT}`);
    console.log(`Документация доступна: http://localhost:${PORT}/api-docs`);
});