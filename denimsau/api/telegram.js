// Простой Telegram-бот DenimSau: только готовые ответы на кнопки меню.
// Без ИИ, без расчётов, без баз данных.
//
// Нужные переменные окружения в Vercel:
//   TELEGRAM_BOT_TOKEN       токен от @BotFather
//   TELEGRAM_WEBHOOK_SECRET  любая длинная случайная строка (латиница и цифры)
//
// Чтобы изменить ответ бота, поправь текст в разделе TEXTS ниже.

// =====================================================================
// 1. TEXTS (готовые ответы)
// =====================================================================

const SAFETY = "Остановитесь при резкой боли, головокружении или дискомфорте в груди.";

const WELCOME =
  "Привет! Я DenimSau, учебный фитнес-помощник.\n" +
  "Показываю тренировки и даю советы по питанию и сну.\n\n" +
  "⚠️ Учебный проект: я не даю медицинских советов и не ставлю диагнозы. " +
  "При проблемах со здоровьем обратитесь к врачу.";

const TEXTS = {
  nutrition:
    "Стройте тарелку вокруг овощей, источника белка, цельнозерновых углеводов и немного полезных жиров. " +
    "Пейте воду и избегайте экстремальных диет.\n\n" +
    "Пример дня: овсянка с фруктами; курица, рис и салат; творог с фруктами; рыба или нежирная говядина с овощами.\n\n" +
    "Перед серьёзными изменениями рациона проконсультируйтесь с врачом или диетологом.",

  habits:
    "Сон: большинству взрослых подходит 7–9 часов. Соблюдайте режим.\n" +
    "Вода: ориентир 6–8 стаканов в день.\n" +
    "Привычки: начните с малого (5 минут), привяжите к привычному делу и не пропускайте дважды подряд.",

  bmi:
    "ИМТ = вес (кг) ÷ рост (м) в квадрате.\n" +
    "Пример: 72 кг и рост 1,75 м → 72 ÷ 3,06 ≈ 23,5.\n\n" +
    "Ниже 18,5: ниже обычного диапазона\n" +
    "18,5–24,9: в обычном диапазоне\n" +
    "25–29,9: выше обычного диапазона\n" +
    "30 и выше: значительно выше обычного диапазона\n\n" +
    "Это учебная оценка, а не медицинский совет. Точный расчёт с калориями есть на сайте DenimSau.",

  w_beginner:
    "Начинающий\n\n" +
    "• Приседание с собственным весом: 3×10\n" +
    "• Отжимание с колен: 3×8\n" +
    "• Ягодичный мостик: 3×12\n" +
    "• Планка: 3×20 с\n\n" + SAFETY,

  w_cardio:
    "Кардио\n\n" +
    "• Быстрая ходьба или бег: 20 мин\n" +
    "• Велосипед: 20 мин\n" +
    "• Интервалы 1 быстро / 2 легко: 6 раундов\n\n" + SAFETY,

  w_strength:
    "Сила\n\n" +
    "• Присед: 3×8–12\n" +
    "• Тяга: 3×10\n" +
    "• Жим над головой: 3×8–10\n" +
    "• Румынская тяга: 3×8\n\n" + SAFETY,

  w_mobility:
    "Подвижность\n\n" +
    "• Кошка-корова: 10 повторов\n" +
    "• Растяжка сгибателей бедра: 30 с на сторону\n" +
    "• Ротация грудного отдела: 8 на сторону\n" +
    "• Растяжка задней поверхности бедра: 30 с на сторону\n\n" + SAFETY,

  unknown: "Я отвечаю только на кнопки меню. Нажмите /start."
};


// =====================================================================
// 2. BUTTONS
// =====================================================================

const MAIN_MENU = [
  [{ text: "🏋️ Тренировки", callback_data: "workout" }, { text: "🥗 Питание", callback_data: "nutrition" }],
  [{ text: "😴 Сон и привычки", callback_data: "habits" }, { text: "🧮 ИМТ", callback_data: "bmi" }]
];

const WORKOUT_MENU = [
  [{ text: "Начинающий", callback_data: "w_beginner" }, { text: "Кардио", callback_data: "w_cardio" }],
  [{ text: "Сила", callback_data: "w_strength" }, { text: "Подвижность", callback_data: "w_mobility" }],
  [{ text: "◀ Меню", callback_data: "menu" }]
];

const BACK_BUTTON = [[{ text: "◀ Меню", callback_data: "menu" }]];


// =====================================================================
// 3. SENDING MESSAGES
// =====================================================================

async function telegram(method, payload) {
  const url = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload)
  });
  return response.json();
}

function send(chatId, text, buttons) {
  return telegram("sendMessage", {
    chat_id: chatId,
    text,
    reply_markup: { inline_keyboard: buttons }
  });
}


// =====================================================================
// 4. HANDLING UPDATES
// =====================================================================

async function handleCallback(query) {
  const chatId = query.message.chat.id;
  const choice = query.data;

  // сообщаем Telegram, что кнопка нажата (иначе на ней крутится часики)
  await telegram("answerCallbackQuery", { callback_query_id: query.id });

  if (choice === "menu") return send(chatId, WELCOME, MAIN_MENU);
  if (choice === "workout") return send(chatId, "Выберите тип тренировки:", WORKOUT_MENU);
  if (TEXTS[choice]) return send(chatId, TEXTS[choice], BACK_BUTTON);
}

async function handleMessage(message) {
  const chatId = message.chat.id;
  const text = (message.text || "").trim().toLowerCase();

  if (text.startsWith("/start") || text.startsWith("/menu") || text.startsWith("/help")) {
    return send(chatId, WELCOME, MAIN_MENU);
  }
  return send(chatId, TEXTS.unknown, MAIN_MENU);
}

module.exports = async function handler(req, res) {
  // страница для проверки в браузере
  if (req.method !== "POST") {
    res.status(200).send("DenimSau bot is running");
    return;
  }

  // без секрета не работаем: так чужие запросы не смогут дергать бота
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret || !process.env.TELEGRAM_BOT_TOKEN) {
    res.status(500).json({ error: "Bot is not configured" });
    return;
  }
  if (req.headers["x-telegram-bot-api-secret-token"] !== secret) {
    res.status(401).json({ error: "Wrong secret" });
    return;
  }

  try {
    const update = req.body || {};
    if (update.callback_query) await handleCallback(update.callback_query);
    else if (update.message) await handleMessage(update.message);
  } catch (error) {
    console.error("Bot error:", error);
  }

  // всегда отвечаем 200, иначе Telegram будет бесконечно повторять запрос
  res.status(200).json({ ok: true });
};