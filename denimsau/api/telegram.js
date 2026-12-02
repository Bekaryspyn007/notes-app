// Telegram-бот DenimSau (серверная функция для Vercel).
// Telegram присылает сюда каждое сообщение (webhook), а мы отвечаем.
//
// Нужные переменные окружения в Vercel (значения в код писать нельзя):
//   TELEGRAM_BOT_TOKEN       токен от @BotFather
//   TELEGRAM_WEBHOOK_SECRET  любая длинная случайная строка (латиница и цифры)
//   ANTHROPIC_API_KEY        тот же ключ, что и для чата на сайте
//
// Язык бота выбирается автоматически по языку интерфейса Telegram у пользователя
// (русский, казахский, иначе английский).

const MODEL = "claude-haiku-5-5";

const SYSTEM_PROMPT =
  "You are DenimSau, a friendly educational fitness assistant in a Telegram chat. " +
  "Give general, safe, concise advice (under 120 words, plain text, no markdown) on exercise, nutrition and healthy habits. " +
  "Never diagnose, never recommend extreme diets, fasting or dangerous training; suggest a doctor for medical issues. " +
  "Say your advice is informational. " +
  "If the question is not about fitness, health or habits, politely say you can only help with those topics.";


// =====================================================================
// 1. TEXTS (en / ru / kk)
// =====================================================================

const TEXT = {
  en: {
    welcome: "Hi! I\u2019m DenimSau, an educational fitness assistant.\nI can calculate BMI, show workouts, give nutrition and sleep tips and answer your fitness questions.\n\n⚠️ Educational project: I don\u2019t give medical advice or diagnoses. See a doctor for health problems.",
    buttons: { workout: "🏋️ Workouts", nutrition: "🥗 Nutrition", habits: "😴 Sleep & habits", bmi: "🧮 BMI", ask: "🤖 Ask AI" },
    chooseWorkout: "Choose a workout type:",
    safety: "Stop if you feel sharp pain, dizziness or chest discomfort.",
    nutrition: "Build your plate around vegetables, a protein source, whole-grain carbs and some healthy fat. Drink water and avoid extreme diets.\n\nExample day: oats with fruit; chicken, rice and salad; cottage cheese with fruit; fish or lean beef with vegetables.\n\nConsult a doctor or dietitian before big diet changes.",
    habits: "Sleep: most adults do well with 7–9 hours. Keep a regular schedule.\nWater: aim for about 6–8 glasses a day.\nHabits: start tiny (5 minutes), tie it to an existing routine and never miss twice in a row.",
    bmiUsage: "Send: /bmi height(cm) weight(kg) age sex\nExample: /bmi 175 72 21 m\n(sex: m or f)",
    bmiResult: (bmi, cat, kcal) => `BMI: ${bmi} (${cat})\nEnergy estimate: about ${kcal} kcal/day to maintain weight (light activity, Mifflin-St Jeor). This is a rough educational estimate, not medical advice.`,
    bmiCats: ["Below the typical range", "Within the typical range", "Above the typical range", "Well above the typical range"],
    waterUsage: "Send: /water number of glasses today\nExample: /water 5",
    waterGood: n => `${n} glasses: hydration looks good today.`,
    waterLow: n => `${n} glasses: drink another glass or two of water today.`,
    sleepUsage: "Send: /sleep hours\nExample: /sleep 6.5",
    sleepGood: h => `${h} h: sleep is in a healthy general range (7–9 h).`,
    sleepLow: h => `${h} h: under 7 h. Try a fixed bedtime and no screens before bed.`,
    askPrompt: "Just type your question about workouts, nutrition, sleep or habits.",
    thinking: "Thinking…",
    aiError: "Sorry, the AI is not available right now. Try /workout, /bmi or the menu buttons.",
    unknown: "I don\u2019t know this command. Use /start to see the menu."
  },
  ru: {
    welcome: "Привет! Я DenimSau, учебный фитнес-ассистент.\nЯ считаю ИМТ, показываю тренировки, даю советы по питанию и сну и отвечаю на вопросы о фитнесе.\n\n⚠️ Учебный проект: я не даю медицинских советов и не ставлю диагнозы. При проблемах со здоровьем обратитесь к врачу.",
    buttons: { workout: "🏋️ Тренировки", nutrition: "🥗 Питание", habits: "😴 Сон и привычки", bmi: "🧮 ИМТ", ask: "🤖 Спросить ИИ" },
    chooseWorkout: "Выберите тип тренировки:",
    safety: "Остановитесь при резкой боли, головокружении или дискомфорте в груди.",
    nutrition: "Стройте тарелку вокруг овощей, источника белка, цельнозерновых углеводов и немного полезных жиров. Пейте воду и избегайте экстремальных диет.\n\nПример дня: овсянка с фруктами; курица, рис и салат; творог с фруктами; рыба или нежирная говядина с овощами.\n\nПеред серьёзными изменениями рациона проконсультируйтесь с врачом или диетологом.",
    habits: "Сон: большинству взрослых подходит 7–9 часов. Соблюдайте режим.\nВода: ориентир 6–8 стаканов в день.\nПривычки: начните с малого (5 минут), привяжите к привычному делу и не пропускайте дважды подряд.",
    bmiUsage: "Отправьте: /bmi рост(см) вес(кг) возраст пол\nПример: /bmi 175 72 21 м\n(пол: м или ж)",
    bmiResult: (bmi, cat, kcal) => `ИМТ: ${bmi} (${cat})\nОценка энергии: около ${kcal} ккал/день для поддержания веса (лёгкая активность, формула Миффлина — Сан-Жеора). Это приблизительная учебная оценка, а не медицинский совет.`,
    bmiCats: ["Ниже обычного диапазона", "В обычном диапазоне", "Выше обычного диапазона", "Значительно выше обычного диапазона"],
    waterUsage: "Отправьте: /water число стаканов за сегодня\nПример: /water 5",
    waterGood: n => `${n} стаканов: сегодня с водой всё хорошо.`,
    waterLow: n => `${n} стаканов: выпейте сегодня ещё стакан-другой воды.`,
    sleepUsage: "Отправьте: /sleep часы\nПример: /sleep 6.5",
    sleepGood: h => `${h} ч: сон в здоровом общем диапазоне (7–9 ч).`,
    sleepLow: h => `${h} ч: меньше 7 ч. Попробуйте ложиться в одно время и не смотреть в экран перед сном.`,
    askPrompt: "Просто напишите вопрос о тренировках, питании, сне или привычках.",
    thinking: "Думаю…",
    aiError: "Извините, ИИ сейчас недоступен. Попробуйте /workout, /bmi или кнопки меню.",
    unknown: "Не знаю такой команды. Отправьте /start, чтобы увидеть меню."
  },
  kk: {
    welcome: "Сәлем! Мен DenimSau, оқу фитнес-көмекшісімін.\nМен ДМИ есептеймін, жаттығуларды көрсетемін, тамақтану мен ұйқы бойынша кеңес беремін және фитнес туралы сұрақтарға жауап беремін.\n\n⚠️ Оқу жобасы: мен медициналық кеңес бермеймін және диагноз қоймаймын. Денсаулық мәселесі болса, дәрігерге барыңыз.",
    buttons: { workout: "🏋️ Жаттығулар", nutrition: "🥗 Тамақтану", habits: "😴 Ұйқы және әдеттер", bmi: "🧮 ДМИ", ask: "🤖 ЖИ-ден сұрау" },
    chooseWorkout: "Жаттығу түрін таңдаңыз:",
    safety: "Қатты ауыру, бас айналу немесе кеудедегі жайсыздық болса, тоқтаңыз.",
    nutrition: "Табақты көкөністер, ақуыз көзі, тұтас дәнді көмірсулар және аздап пайдалы майдан құрастырыңыз. Су ішіңіз, шектен тыс диеталардан аулақ болыңыз.\n\nКүн мысалы: жемістері бар сұлы; тауық еті, күріш және салат; жемістермен сүзбе; балық немесе майсыз сиыр еті көкөніспен.\n\nРационды қатты өзгертпес бұрын дәрігермен немесе диетологпен кеңесіңіз.",
    habits: "Ұйқы: көпшілік ересектерге 7–9 сағат жеткілікті. Режимді сақтаңыз.\nСу: күніне шамамен 6–8 стақан.\nӘдеттер: кішкентайдан бастаңыз (5 минут), бар әдетке байлаңыз және қатарынан екі рет жібермеңіз.",
    bmiUsage: "Жіберіңіз: /bmi бойы(см) салмағы(кг) жасы жынысы\nМысал: /bmi 175 72 21 е\n(жынысы: е немесе ә)",
    bmiResult: (bmi, cat, kcal) => `ДМИ: ${bmi} (${cat})\nЭнергия бағасы: салмақты сақтауға шамамен ${kcal} ккал/күн (жеңіл белсенділік, Миффлин — Сан-Жеор). Бұл шамамен оқу бағасы, медициналық кеңес емес.`,
    bmiCats: ["Әдеттегі диапазоннан төмен", "Әдеттегі диапазонда", "Әдеттегі диапазоннан жоғары", "Әдеттегі диапазоннан әлдеқайда жоғары"],
    waterUsage: "Жіберіңіз: /water бүгінгі стақан саны\nМысал: /water 5",
    waterGood: n => `${n} стақан: бүгін су режимі жақсы.`,
    waterLow: n => `${n} стақан: бүгін тағы бір-екі стақан су ішіңіз.`,
    sleepUsage: "Жіберіңіз: /sleep сағат\nМысал: /sleep 6.5",
    sleepGood: h => `${h} сағ: ұйқы жалпы сау диапазонда (7–9 сағ).`,
    sleepLow: h => `${h} сағ: 7 сағаттан аз. Бекітілген уақытта жатыңыз және жатар алдында экранға қарамаңыз.`,
    askPrompt: "Жаттығу, тамақтану, ұйқы немесе әдеттер туралы сұрағыңызды жазыңыз.",
    thinking: "Ойланып жатырмын…",
    aiError: "Кешіріңіз, ЖИ қазір қолжетімсіз. /workout, /bmi немесе мәзір батырмаларын көріңіз.",
    unknown: "Бұл команда белгісіз. Мәзірді көру үшін /start жіберіңіз."
  }
};


// =====================================================================
// 2. WORKOUT DATA (те же упражнения, что и на сайте)
// =====================================================================

const WORKOUT_TITLES = {
  beginner: { en: "Beginner",  ru: "Начинающий",  kk: "Бастаушы" },
  cardio:   { en: "Cardio",    ru: "Кардио",      kk: "Кардио" },
  strength: { en: "Strength",  ru: "Сила",        kk: "Күш" },
  mobility: { en: "Mobility",  ru: "Подвижность", kk: "Икемділік" }
};

// [ключ упражнения, повторы]; {s} {min} {rounds} {side} подставляются по языку
const WORKOUTS = {
  beginner: [["squat", "3×10"], ["kneePushup", "3×8"], ["glute", "3×12"], ["plank", "3×20{s}"]],
  cardio:   [["walk", "20{min}"], ["cycling", "20{min}"], ["intervals", "6{rounds}"]],
  strength: [["squatLoad", "3×8–12"], ["row", "3×10"], ["press", "3×8–10"], ["rdl", "3×8"]],
  mobility: [["catcow", "10"], ["hipflexor", "30{s}{side}"], ["thoracic", "8{side}"], ["hamstring", "30{s}{side}"]]
};

const EXERCISE_NAMES = {
  squat:      { en: "Bodyweight squat",     ru: "Приседание с собственным весом", kk: "Өз салмағымен отырып-тұру" },
  kneePushup: { en: "Knee push-up",         ru: "Отжимание с колен",              kk: "Тізеден жерден итерілу" },
  glute:      { en: "Glute bridge",         ru: "Ягодичный мостик",               kk: "Бөксе көпірі" },
  plank:      { en: "Plank",                ru: "Планка",                         kk: "Планка" },
  walk:       { en: "Brisk walk or jog",    ru: "Быстрая ходьба или бег",         kk: "Жылдам жүру немесе жүгіру" },
  cycling:    { en: "Cycling",              ru: "Велосипед",                      kk: "Велосипед" },
  intervals:  { en: "Intervals 1 fast / 2 easy", ru: "Интервалы 1 быстро / 2 легко", kk: "Интервал 1 жылдам / 2 жеңіл" },
  squatLoad:  { en: "Squat",                ru: "Присед",                         kk: "Отырып-тұру" },
  row:        { en: "Row",                  ru: "Тяга",                           kk: "Тарту" },
  press:      { en: "Overhead press",       ru: "Жим над головой",                kk: "Бас үстінен жату" },
  rdl:        { en: "Romanian deadlift",    ru: "Румынская тяга",                 kk: "Румындық тарту" },
  catcow:     { en: "Cat-cow",              ru: "Кошка-корова",                   kk: "Мысық-сиыр" },
  hipflexor:  { en: "Hip flexor stretch",   ru: "Растяжка сгибателей бедра",      kk: "Жамбас июшілерін созу" },
  thoracic:   { en: "Thoracic rotation",    ru: "Ротация грудного отдела",        kk: "Кеуде бөлімін бұру" },
  hamstring:  { en: "Hamstring stretch",    ru: "Растяжка задней поверхности бедра", kk: "Сан сіңірлерін созу" }
};

const UNITS = {
  "{s}":      { en: " s",      ru: " с",       kk: " с" },
  "{min}":    { en: " min",    ru: " мин",     kk: " мин" },
  "{rounds}": { en: " rounds", ru: " раундов", kk: " раунд" },
  "{side}":   { en: "/side",   ru: " на сторону", kk: " әр жаққа" }
};

function workoutText(lang, key) {
  const lines = WORKOUTS[key].map(([name, reps]) => {
    let amount = reps;
    for (const token in UNITS) amount = amount.split(token).join(UNITS[token][lang]);
    return `• ${EXERCISE_NAMES[name][lang]}: ${amount}`;
  });
  return `${WORKOUT_TITLES[key][lang]}\n\n${lines.join("\n")}\n\n${TEXT[lang].safety}`;
}


// =====================================================================
// 3. CALCULATIONS (те же формулы, что и на сайте)
// =====================================================================

function bmiReply(lang, args) {
  const t = TEXT[lang];
  const [heightRaw, weightRaw, ageRaw, sexRaw = "m"] = args;
  const height = Number(heightRaw);
  const weight = Number(weightRaw);
  const age = Number(ageRaw);

  const valid = height >= 100 && height <= 250 && weight >= 30 && weight <= 300 && age >= 10 && age <= 100;
  if (!valid) return t.bmiUsage;

  const isFemale = /^(f|ж|ә)/i.test(sexRaw);
  const heightM = height / 100;
  const bmi = weight / (heightM * heightM);

  // формула Миффлина-Сан Жеора, лёгкая активность (коэффициент 1.375)
  const bmr = 10 * weight + 6.25 * height - 5 * age + (isFemale ? -161 : 5);
  const kcal = Math.round(bmr * 1.375);

  let category = 3;
  if (bmi < 18.5) category = 0;
  else if (bmi < 25) category = 1;
  else if (bmi < 30) category = 2;

  return t.bmiResult(bmi.toFixed(1), t.bmiCats[category], kcal);
}

function waterReply(lang, args) {
  const t = TEXT[lang];
  const glasses = Number(args[0]);
  if (!(glasses >= 0 && glasses <= 20)) return t.waterUsage;
  return glasses >= 6 ? t.waterGood(glasses) : t.waterLow(glasses);
}

function sleepReply(lang, args) {
  const t = TEXT[lang];
  const hours = Number(String(args[0]).replace(",", "."));
  if (!(hours >= 0 && hours <= 16)) return t.sleepUsage;
  return hours >= 7 ? t.sleepGood(hours) : t.sleepLow(hours);
}


// =====================================================================
// 4. TELEGRAM AND AI HELPERS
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
  const payload = { chat_id: chatId, text };
  if (buttons) payload.reply_markup = { inline_keyboard: buttons };
  return telegram("sendMessage", payload);
}

function mainMenu(lang) {
  const b = TEXT[lang].buttons;
  return [
    [{ text: b.workout, callback_data: "menu:workout" }, { text: b.nutrition, callback_data: "menu:nutrition" }],
    [{ text: b.habits, callback_data: "menu:habits" }, { text: b.bmi, callback_data: "menu:bmi" }],
    [{ text: b.ask, callback_data: "menu:ask" }]
  ];
}

function workoutMenu(lang) {
  const keys = Object.keys(WORKOUTS);
  return keys.map(key => [{ text: WORKOUT_TITLES[key][lang], callback_data: "w:" + key }]);
}

function pickLanguage(user) {
  const code = (user && user.language_code || "en").slice(0, 2);
  return code === "ru" || code === "kk" ? code : "en";
}

async function askClaude(question, lang) {
  const names = { en: "English", ru: "Russian", kk: "Kazakh" };
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 400,
      system: SYSTEM_PROMPT + " Reply in " + names[lang] + ".",
      messages: [{ role: "user", content: question.slice(0, 1000) }]
    })
  });
  if (!response.ok) throw new Error("AI error " + response.status);
  const data = await response.json();
  return (data.content || []).map(part => part.text || "").join("").trim();
}


// =====================================================================
// 5. HANDLING UPDATES
// =====================================================================

async function handleCommand(chatId, lang, text) {
  const t = TEXT[lang];
  const [first, ...args] = text.trim().split(/\s+/);
  const command = first.split("@")[0].toLowerCase();

  switch (command) {
    case "/start":
    case "/help":     return send(chatId, t.welcome, mainMenu(lang));
    case "/workout":  return send(chatId, t.chooseWorkout, workoutMenu(lang));
    case "/nutrition": return send(chatId, t.nutrition);
    case "/habits":   return send(chatId, t.habits);
    case "/bmi":      return send(chatId, args.length ? bmiReply(lang, args) : t.bmiUsage);
    case "/water":    return send(chatId, args.length ? waterReply(lang, args) : t.waterUsage);
    case "/sleep":    return send(chatId, args.length ? sleepReply(lang, args) : t.sleepUsage);
    default:          return send(chatId, t.unknown);
  }
}

async function handleQuestion(chatId, lang, text) {
  const t = TEXT[lang];
  await telegram("sendChatAction", { chat_id: chatId, action: "typing" });
  try {
    const answer = await askClaude(text, lang);
    await send(chatId, answer || t.aiError);
  } catch (error) {
    await send(chatId, t.aiError);
  }
}

async function handleCallback(query) {
  const chatId = query.message.chat.id;
  const lang = pickLanguage(query.from);
  const t = TEXT[lang];
  const data = query.data || "";

  await telegram("answerCallbackQuery", { callback_query_id: query.id });

  if (data.startsWith("w:")) {
    const key = data.slice(2);
    if (WORKOUTS[key]) return send(chatId, workoutText(lang, key));
  }
  switch (data) {
    case "menu:workout":   return send(chatId, t.chooseWorkout, workoutMenu(lang));
    case "menu:nutrition": return send(chatId, t.nutrition);
    case "menu:habits":    return send(chatId, t.habits);
    case "menu:bmi":       return send(chatId, t.bmiUsage);
    case "menu:ask":       return send(chatId, t.askPrompt);
  }
}

async function handleUpdate(update) {
  if (update.callback_query) return handleCallback(update.callback_query);

  const message = update.message;
  if (!message || typeof message.text !== "string") return;

  const chatId = message.chat.id;
  const lang = pickLanguage(message.from);

  if (message.text.startsWith("/")) return handleCommand(chatId, lang, message.text);
  return handleQuestion(chatId, lang, message.text);
}

module.exports = async function handler(req, res) {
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
    await handleUpdate(req.body || {});
  } catch (error) {
    console.error("Bot error:", error);
  }
  // всегда отвечаем 200, иначе Telegram будет бесконечно повторять запрос
  res.status(200).json({ ok: true });
};