// Простой Telegram-бот DenimSau на казахском языке: только готовые ответы на кнопки меню.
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

const SAFETY = "Қатты ауыру, бас айналу немесе кеудедегі жайсыздық болса, тоқтаңыз.";

const WELCOME =
  "Сәлем! Мен DenimSau, оқу фитнес-көмекшісімін.\n" +
  "Жаттығуларды көрсетемін, тамақтану мен ұйқы бойынша кеңес беремін.\n\n" +
  "⚠️ Оқу жобасы: мен медициналық кеңес бермеймін және диагноз қоймаймын. " +
  "Денсаулық мәселесі болса, дәрігерге барыңыз.";

const TEXTS = {
  nutrition:
    "Табақты көкөністер, ақуыз көзі, тұтас дәнді көмірсулар және аздап пайдалы майдан құрастырыңыз. " +
    "Су ішіңіз, шектен тыс диеталардан аулақ болыңыз.\n\n" +
    "Күн мысалы: жемістері бар сұлы; тауық еті, күріш және салат; жемістермен сүзбе; балық немесе майсыз сиыр еті көкөніспен.\n\n" +
    "Рационды қатты өзгертпес бұрын дәрігермен немесе диетологпен кеңесіңіз.",

  habits:
    "Ұйқы: көпшілік ересектерге 7–9 сағат жеткілікті. Режимді сақтаңыз.\n" +
    "Су: күніне шамамен 6–8 стақан.\n" +
    "Әдеттер: кішкентайдан бастаңыз (5 минут), бар әдетке байлаңыз және қатарынан екі рет жібермеңіз.",

  bmi:
    "ДМИ = салмағы (кг) ÷ бойының (м) квадраты.\n" +
    "Мысал: 72 кг және бойы 1,75 м → 72 ÷ 3,06 ≈ 23,5.\n\n" +
    "18,5-тен төмен: әдеттегі диапазоннан төмен\n" +
    "18,5–24,9: әдеттегі диапазонда\n" +
    "25–29,9: әдеттегі диапазоннан жоғары\n" +
    "30 және одан жоғары: әдеттегі диапазоннан әлдеқайда жоғары\n\n" +
    "Бұл оқу бағасы, медициналық кеңес емес. Калориямен толық есептеу DenimSau сайтында бар.",

  w_beginner:
    "Бастаушы\n\n" +
    "• Өз салмағымен отырып-тұру: 3×10\n" +
    "• Тізеден жерден итерілу: 3×8\n" +
    "• Бөксе көпірі: 3×12\n" +
    "• Планка: 3×20 с\n\n" + SAFETY,

  w_cardio:
    "Кардио\n\n" +
    "• Жылдам жүру немесе жүгіру: 20 мин\n" +
    "• Велосипед: 20 мин\n" +
    "• Интервал 1 жылдам / 2 жеңіл: 6 раунд\n\n" + SAFETY,

  w_strength:
    "Күш\n\n" +
    "• Отырып-тұру: 3×8–12\n" +
    "• Тарту: 3×10\n" +
    "• Бас үстінен жату: 3×8–10\n" +
    "• Румындық тарту: 3×8\n\n" + SAFETY,

  w_mobility:
    "Икемділік\n\n" +
    "• Мысық-сиыр: 10 қайталау\n" +
    "• Жамбас июшілерін созу: 30 с әр жаққа\n" +
    "• Кеуде бөлімін бұру: 8 әр жаққа\n" +
    "• Сан сіңірлерін созу: 30 с әр жаққа\n\n" + SAFETY,

  unknown: "Мен тек мәзір батырмаларына жауап беремін. /start басыңыз."
};


// =====================================================================
// 2. BUTTONS
// =====================================================================

const MAIN_MENU = [
  [{ text: "🏋️ Жаттығулар", callback_data: "workout" }, { text: "🥗 Тамақтану", callback_data: "nutrition" }],
  [{ text: "😴 Ұйқы және әдеттер", callback_data: "habits" }, { text: "🧮 ДМИ", callback_data: "bmi" }]
];

const WORKOUT_MENU = [
  [{ text: "Бастаушы", callback_data: "w_beginner" }, { text: "Кардио", callback_data: "w_cardio" }],
  [{ text: "Күш", callback_data: "w_strength" }, { text: "Икемділік", callback_data: "w_mobility" }],
  [{ text: "◀ Мәзір", callback_data: "menu" }]
];

const BACK_BUTTON = [[{ text: "◀ Мәзір", callback_data: "menu" }]];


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
  if (choice === "workout") return send(chatId, "Жаттығу түрін таңдаңыз:", WORKOUT_MENU);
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