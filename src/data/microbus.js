export const microbusArc = {
  id: "microbus",
  title: "ميكروباص الغربية",
  subtitle: "طنطا - الناصرية - سمنود",
  icon: "🚐",
  color: "#FACC15",
  startScene: "microbus_1",
};

export const microbusScenes = [
  {
    id: "microbus_1",
    arc: "microbus",
    title: "موقف الجلاء - طنطا",
    text: 'راكب من موقف الجلاء في طنطا وبتقول للسواق: "الناصرية لو سمحت". السواق بصلك وقال: "لو وافقت". محدش من الركاب استغرب.',
    choices: [
      {
        text: "🚐 أقعد جنب السواق",
        next: "microbus_2a",
      },
      {
        text: "🪑 أقعد آخر كرسي",
        next: "microbus_2b",
      },
    ],
  },

  {
    id: "microbus_2a",
    arc: "microbus",
    title: "الطريق بيختار",
    text: 'السواق قال: "احنا مش بنختار الطريق... الطريق هو اللي بيختارنا." وفجأة دخل شارع عمرك ما شوفته في طنطا.',
    choices: [
      {
        text: "❓ أسأله إحنا فين",
        next: "microbus_3a",
      },
      {
        text: "😶 أسكت",
        next: "microbus_3b",
      },
    ],
  },

  {
    id: "microbus_2b",
    arc: "microbus",
    title: "الأجرة مدفوعة",
    text: 'الراجل اللي جنبك دفعلك الأجرة وقال: "أنا دافعها من الخميس الجاي".',
    choices: [
      {
        text: "🤨 يعني إيه الخميس الجاي؟",
        next: "microbus_3c",
      },
      {
        text: "💰 أخد الفكة",
        next: "microbus_3d",
      },
    ],
  },

  {
    id: "microbus_3a",
    arc: "microbus",
    title: "الناصرية القديمة",
    text: "السواق قال: الناصرية دي نسخة 1999... لو نزلت مش هتعرف ترجع.",
    choices: [
      {
        text: "🚪 أنزل",
        next: "ending_microbus_walk_alone",
      },
      {
        text: "🚐 كمل",
        next: "microbus_4",
      },
    ],
  },

  {
    id: "microbus_3b",
    arc: "microbus",
    title: "كل الركاب حافظين",
    text: "الركاب بدأوا يغنوا أغنية عن طنطا... إنت الوحيد اللي مش حافظها، فكلهم بصوا عليك باستغراب.",
    choices: [
      {
        text: "🎤 أغني",
        next: "ending_microbus_join_song",
      },
      {
        text: "🙄 أسكت",
        next: "microbus_4",
      },
    ],
  },

  {
    id: "microbus_3c",
    arc: "microbus",
    title: "عم سيد",
    text: 'قالك: "إحنا بنركب مع بعض كل أسبوع... بس إنت بتنسى".',
    choices: [
      {
        text: "😨 أصدقه",
        next: "ending_microbus_prophet_passenger",
      },
      {
        text: "😂 أضحك",
        next: "microbus_4",
      },
    ],
  },

  {
    id: "microbus_3d",
    arc: "microbus",
    title: "فكة الغربية",
    text: 'الفكة مكتوب عليها "محافظة الغربية - إصدار محدود".',
    choices: [
      {
        text: "🪙 أحتفظ بيها",
        next: "ending_microbus_currency",
      },
      {
        text: "↩️ أرجعها",
        next: "microbus_4",
      },
    ],
  },

  {
    id: "microbus_4",
    arc: "microbus",
    title: "بدل الناصرية... سمنود",
    text: 'السواق وقف وقال: "الناصرية اتأجلت... هنعدي سمنود الأول". كل الركاب قالوا: "تمام".',
    choices: [
      {
        text: "❓ مين أجلها؟",
        next: "microbus_5a",
      },
      {
        text: "👍 خلاص ماشي",
        next: "microbus_5b",
      },
    ],
  },

  {
    id: "microbus_5a",
    arc: "microbus",
    title: "لجنة سمنود العليا",
    text: 'السواق قال: "قرار من لجنة سمنود العليا". الراجل اللي وراك قال: "متتكلمش عليهم بصوت عالي".',
    choices: [
      {
        text: "😂 أقول مفيش لجنة كده",
        next: "ending_microbus_committee",
      },
      {
        text: "😶 أسكت",
        next: "microbus_6",
      },
    ],
  },

  {
    id: "microbus_5b",
    arc: "microbus",
    title: "جواز سفر سمنود",
    text: "كل الركاب طلعوا بطاقات لونها بنفسجي. الكمسري بصلك وقال: جواز سفر سمنود فين؟",
    choices: [
      {
        text: "😅 أقول نسيته",
        next: "ending_microbus_passport",
      },
      {
        text: "🏃 أجري",
        next: "microbus_6",
      },
    ],
  },

  {
    id: "microbus_6",
    arc: "microbus",
    title: "آخر الخط",
    text: 'الميكروباص وقف وسط أرض زراعية. السواق قال: "دي طنطا بعد 50 سنة".',
    choices: [
      {
        text: "🌾 أنزل",
        next: "ending_microbus_future",
      },
      {
        text: "🚐 أفضل قاعد",
        next: "ending_microbus_loop",
      },
    ],
  },
];