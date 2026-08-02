export const elevatorArc = {
  id: 'elevator',
  title: 'الأسانسير',
  subtitle: 'نزلة زبالة عادية جدًا',
  icon: '🛗',
  color: '#FACC15',
  startScene: 'elevator_1',
}

export const elevatorScenes = [
  {
    id: 'elevator_1',
    arc: 'elevator',
    title: 'نزلة زبالة',
    text: 'داخل الأسانسير في نفس عمارتك عشان تنزل الزبالة. الأسانسير بيقعد ثانيتين "بيفكر" قبل ما يتحرك، زي كل مرة.',
    choices: [
      { text: 'تدوس الدور الأرضي تاني', next: 'elevator_2a' },
      { text: 'تدوس زرار الطوارئ من الملل', next: 'elevator_2b' },
    ],
  },
  {
    id: 'elevator_2a',
    arc: 'elevator',
    title: 'أرقام سالبة',
    text: 'الأسانسير بيتحرك، بس الشاشة بتعد سالب: -1... -2... -3. صوت مسجل بيقول بهدوء: "أهلًا بيكم في الأدوار اللي تحت الأرض" وكأنه إعلان طبيعي جدًا.',
    choices: [
      { text: 'تكمل تنزل معاه', next: 'elevator_3a' },
      { text: 'تحاول توقفه', next: 'elevator_3b' },
    ],
  },
  {
    id: 'elevator_2b',
    arc: 'elevator',
    title: 'كول سنتر الأسانسير',
    text: 'زرار الطوارئ بيوصلك بموظف كول سنتر، بيسألك بصوت رسمي: "تمام، حضرتك عايز تشتكي ولا تحجز؟"',
    choices: [
      { text: 'تسأل تحجز إيه بالظبط', next: 'elevator_3c' },
      { text: 'تقفل الخط وتحاول تخرج', next: 'elevator_3d' },
    ],
  },
  {
    id: 'elevator_3a',
    arc: 'elevator',
    title: 'سوق تحت الأرض',
    text: 'بتوصل لدور -3، تلاقيه سوق كامل تحت الأرض، الناس بتشتري وتبيع "دقايق من وقتهم" بدل الفلوس. عم رجب واقف هناك بيبيع.',
    choices: [
      { text: 'تشتري حاجة بدقايق من وقتك', next: 'ending_elevator_time_market' },
      { text: 'تسأل عم رجب يطلعك من هنا', next: 'elevator_4' },
    ],
  },
  {
    id: 'elevator_3b',
    arc: 'elevator',
    title: 'أسفل أكتر بس',
    text: 'بتحاول توقف الأسانسير، تكتشف إن مفيش زراير غير "أسفل" و"أسفل أكتر". محدش من جوه اتضايق من الموضوع.',
    choices: [
      { text: 'تدوس أسفل أكتر', next: 'ending_elevator_deeper' },
      { text: 'تنط بره وهو لسه ماشي', next: 'ending_elevator_jump_out' },
    ],
  },
  {
    id: 'elevator_3c',
    arc: 'elevator',
    title: 'إثبات إنك جاهز',
    text: '"تقدر تحجز رحلة للدور اللي انت اتولدت فيه، بس الأول لازم تثبت انك جاهز" — وبيسألك سؤال غريب جدًا عن حاجة من طفولتك.',
    choices: [
      { text: 'ترد على السؤال', next: 'ending_elevator_childhood_floor' },
      { text: 'ترفض تجاوب وتقفل الخط', next: 'elevator_4' },
    ],
  },
  {
    id: 'elevator_3d',
    arc: 'elevator',
    title: 'الدور اللي مش موجود',
    text: 'تقفل الخط، الباب بيتفتح لوحده على طابق مش موجود في مخطط العمارة أصلًا. ناس بتلعب طرنيب وعايشة هناك من زمان، وكأن ده أعادي حاجة.',
    choices: [
      { text: 'تقعد تلعب معاهم', next: 'ending_elevator_card_floor' },
      { text: 'تدور على سلم تنزل بيه', next: 'elevator_4' },
    ],
  },
  {
    id: 'elevator_4',
    arc: 'elevator',
    title: 'عم رجب على سلم مش موجود',
    text: 'تلاقي عم رجب واقف على سلم مش موجود في تصميم العمارة أصلًا. بيقولك بهدوء: "انت جاهز تشوف الحقيقة، ولا لسه؟"',
    choices: [
      { text: '"أيوه، وريني"', next: 'ending_elevator_truth' },
      { text: '"لأ، خليني أرجع بيتي عادي"', next: 'ending_elevator_go_home' },
      {
        text: '"مين اللجنة اللي بتتحكم في كل ده؟"',
        next: 'ending_secret_committee',
        requires: { minEndings: 5 },
      },
    ],
  },
]
