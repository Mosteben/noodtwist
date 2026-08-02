export const apartmentArc = {
  id: 'apartment',
  title: 'الشقة',
  subtitle: 'يوم عادي... تقريبًا',
  icon: '🏠',
  color: '#FACC15',
  startScene: 'apartment_1',
}

export const apartmentScenes = [
  {
    id: 'apartment_1',
    arc: 'apartment',
    title: 'النت واقع تاني',
    text: 'قاعد في الصالة مستني فني الإنترنت من الصبح. الجرس بيرن فجأة. مفيش حد قالك إنه جاي دلوقتي.',
    choices: [
      { text: 'تفتح الباب على طول', next: 'apartment_2a' },
      { text: 'تتأكد مين قبل ما تفتح', next: 'apartment_2b' },
    ],
  },
  {
    id: 'apartment_2a',
    arc: 'apartment',
    title: 'اتنين بنفس الوش',
    text: 'بتفتح تلاقي فني الإنترنت... واقف جنبه فني تاني بنفس الوش بالظبط. بيقولولك بهدوء: "احنا الاتنين الفني الأصلي، مفيش مشكلة".',
    choices: [
      { text: 'تسيبهم يدخلوا الاتنين', next: 'apartment_3a' },
      { text: 'تسأل مين الأصلي فيهم', next: 'apartment_3b' },
    ],
  },
  {
    id: 'apartment_2b',
    arc: 'apartment',
    title: 'حاجة غريبة في العين السحرية',
    text: 'بتبص من العين السحرية، تلاقي عم رجب البواب واقف مقلوب على السقف بره الباب، وبيتكلم عادي عن حرارة الجو النهارده.',
    choices: [
      { text: 'تفتح وتتكلم معاه عادي', next: 'apartment_3c' },
      { text: 'تقفل العين وتفتح تاني', next: 'apartment_3d' },
    ],
  },
  {
    id: 'apartment_3a',
    arc: 'apartment',
    title: 'العدد بيزيد',
    text: 'الفنيين بيصلحوا الراوتر، بس كل ما يخلصوا خطوة يظهر فني تالت بنفس الوش. مفيش حد من الجيران اللي بيمروا مستغرب.',
    choices: [
      { text: 'تحاول توقف الموضوع وتعدهم', next: 'ending_apartment_infinite_technicians' },
      { text: 'تسيب الموضوع وتعمل شاي للكل', next: 'ending_apartment_tea_party' },
    ],
  },
  {
    id: 'apartment_3b',
    arc: 'apartment',
    title: 'وانت مين الأصلي؟',
    text: 'بتسأل "مين منكو الأصلي؟"، فيردوا عليك بسؤال: "وانت مين منك الأصلي؟" وتلاقي نسخة منك واقفة جنبك، بتلبس نفس اللبس بالظبط.',
    choices: [
      { text: 'تتكلم مع نسختك', next: 'ending_apartment_duplicate_self' },
      { text: 'تسيب الشقة وتنزل السلم', next: 'apartment_4' },
    ],
  },
  {
    id: 'apartment_3c',
    arc: 'apartment',
    title: 'تنضيف من فوق لتحت',
    text: '"العمارة بتتنضف من فوق لتحت النهارده، عشان كده كل حاجة مقلوبة لحد الساعة ٦"، عم رجب بيقولها وكأنها نشرة جوية عادية. بيطلب مساعدتك في تنضيف السقف.',
    choices: [
      { text: 'توافق وتساعده', next: 'ending_apartment_upside_down_building' },
      { text: 'ترفض وتقفل الباب', next: 'ending_apartment_normal_denial' },
    ],
  },
  {
    id: 'apartment_3d',
    arc: 'apartment',
    title: 'زعلان مني ليه؟',
    text: 'تقفل العين وتفتح تاني، تلاقي عم رجب واقف عادي جدًا، بيسألك "زعلان مني ليه من الصبح؟" وكأنه عارف حاجة انت لسه ما شفتهاش.',
    choices: [
      { text: 'تسأله عن اللي شفته في العين', next: 'ending_apartment_gaslight' },
      { text: 'تسيب الموضوع وتمشي معاه', next: 'apartment_4' },
    ],
  },
  {
    id: 'apartment_4',
    arc: 'apartment',
    title: 'السلم المخفي',
    text: 'عم رجب بيقولك "تعال أوريك حاجة"، وياخدك لسلم مش موجود في تصميم العمارة، مؤدي لسطح فيه باب تاني، شكله نفس باب شقتك بالظبط.',
    choices: [
      { text: 'تدخل الباب', next: 'ending_apartment_mirror_building' },
      { text: 'ترفض وترجع تحت', next: 'ending_apartment_stay_confused' },
    ],
  },
]
