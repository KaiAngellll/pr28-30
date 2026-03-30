module.exports = {
    PORT: process.env.PORT || 3000,       // порт для запуска сервера

    ITEMS_PER_PAGE: 10,           // количество записей на одной странице
    MAX_ITEMS_PER_PAGE: 20,       // максимально допустимое количество записей на страницу

    ORDER_STATUSES: [       // список возможных состояний заказа
        "new",                    // новый заказ
        "processing",            // в обработке
        "ready_for_pickup",      // готов к выдаче
        "completed",             // выполнен
        "canceled"               // отменен
    ],

    API_PREFIX: "/api",          // базовый путь для API-эндпоинтов

    ADMIN_CREDENTIALS: {        // учетные данные для входа в админку
        username: "admin",
        password: "secret",
    },

    DEFAULT_PHONE_REGEX: /^\-7\(d{3}\)\d{3}-\\d{2}-\d{2}$/,   // регулярное выражение для валидации номера телефона
    MIN_NAME_LENGTH: 3,       // минимально допустимая длина имени
    MAX_NAME_LENGTH: 50,      // максимально допустимая длина имени

    STATS_CACHE_TTL: 60 * 1000,   // продолжительность хранения кэшированной статистики 
};