const swaggerJsdoc = require("swagger-jsdoc");      // подключаем библиотеку для создания документации
const path = require("path");                        // подключаем для работы с путями к файлам

const options = {          // настройки документации
    definition : {         // основная информация об API
        openapi: "3.0.0",
        info: {
            title: "Магазин техники API",
            version: "1.0.0",
            description:
               "REST API для управления клиентами, заказами и пунктами выдачи (ПВЗ).",
        },
        servers: [         // адреса, где работает API
            {
                url: "http://localhost:3000",
                description: "Локальный сервер (разработка)",
            },
        ],
        components: {      // настройка входа через логин и пароль
            securitySchemes: {
                basicAuth: {
                    type: "http",
                    scheme: "basic",
                    description:
                       "Basic Authentication для доступа к административным эндпоинтам. Используйте учетные данные из конфигурации.",
                },
            },
        },
    },
    apis: ["./docs/*.yaml"],   // тут лежат файлы с описанием всех маршрутов
};

const specs = swaggerJsdoc(options);   // собираем документацию из настроек и файлов

module.exports  = specs;       