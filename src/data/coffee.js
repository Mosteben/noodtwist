export const coffeeArc = {
  id: 'coffee',
  title: 'الكافيه',
  subtitle: 'الأوردر المعتاد',
  icon: '☕',
  color: '#FACC15',
  startScene: 'coffee_1',
}

export const coffeeScenes = [
  {
    id: 'coffee_1',
    arc: 'coffee',
    title: 'الأوردر المعتاد',
    text: 'داخل الكافيه اللي بتيجيله كل يوم تطلب قهوتك المعتادة. الباريستا يبصلك ويسألك: "اسم حضرتك ايه؟" مع إنك زبون تابت من شهور.',
    choices: [
      { text: 'تقوله اسمك عادي', next: 'coffee_2a' },
      { text: 'تسأله "مش بتعرفني؟"', next: 'coffee_2b' },
    ],
  },
  {
    id: 'coffee_2a',
    arc: 'coffee',
    title: 'اسم تاني على الكوب',
    text: 'الباريستا يكتب اسمك على الكوب، بس يطلع مكتوب اسم شخص تاني تمامًا. بيقولك بابتسامة: "أهو ده انت النهارده".',
    choices: [
      { text: 'توافق وتاخد الكوب زي ما هو', next: 'ending_coffee_new_identity' },
      { text: 'تصحح له الاسم', next: 'coffee_3b' },
    ],
  },
  {
    id: 'coffee_2b',
    arc: 'coffee',
    title: 'يوم صفر تاني',
    text: '"احنا بنتقابل كل يوم من ٣ سنين، بس النهارده يوم صفر تاني" يقولها الباريستا بهدوء، وكل الزباين حواليك بيسيبوا نفس الكلام بالظبط.',
    choices: [
      { text: 'تسأل "يوم صفر يعني ايه؟"', next: 'coffee_3c' },
      { text: 'تطلب القهوة وتسكت', next: 'coffee_3d' },
    ],
  },
  {
    id: 'coffee_3b',
    arc: 'coffee',
    title: 'زي ما احنا عايزين نشوفك',
    text: 'الباريستا يصر إن الاسم صح، وبيقولك بابتسامة عادية جدًا: "احنا بنشوفك زي ما احنا عايزين نشوفك، مش أكتر ولا أقل".',
    choices: [
      { text: 'تقبل الموضوع وتاخد الكوب', next: 'ending_coffee_mirror_name' },
      { text: 'تسيب القهوة وتمشي', next: 'ending_coffee_walk_out' },
    ],
  },
  {
    id: 'coffee_3c',
    arc: 'coffee',
    title: 'أول زبون في التاريخ',
    text: '"يوم صفر" معناه إن الكافيه بيرجع يفتح لأول مرة كل يوم من غير ذاكرة، يعني انت أول زبون في تاريخ المكان كل يوم، من غير ما حد يفتكر امبارح.',
    choices: [
      { text: 'تقول "طب وأنا بفتكر امبارح ليه؟"', next: 'ending_coffee_only_one_who_remembers' },
      { text: 'ماتسألش وتاخد القهوة', next: 'coffee_4' },
    ],
  },
  {
    id: 'coffee_3d',
    arc: 'coffee',
    title: 'الفنجان الفاضي',
    text: 'بتطلب قهوتك، بييجيلك فنجان فاضي تمامًا، ومكتوب عليه "المية اتصرفت النهارده". كل الزباين شاربين من فناجين فاضية براحتهم الكاملة.',
    choices: [
      { text: 'تشرب "الفاضي" زي الكل', next: 'ending_coffee_empty_cup' },
      { text: 'تطلب مية عادية بس', next: 'coffee_4' },
    ],
  },
  {
    id: 'coffee_4',
    arc: 'coffee',
    title: 'الباب اللي ورا الكاونتر',
    text: 'الباريستا يقولك: "تعرف إن العمارة اللي جنبنا فيها أسانسير بينزل تحت الأرض؟ وعم رجب بيشتغل هناك كمان"، وبيطلع من ورا الكاونتر باب مش موجود قبل كده.',
    choices: [
      { text: 'تدخل الباب', next: 'ending_coffee_hidden_door' },
      { text: 'تسيب الكافيه فورًا', next: 'ending_coffee_leave_now' },
      {
        text: 'تسأله "انت كمان تقصد اللجنة؟"',
        next: 'ending_secret_committee',
        requires: { minEndings: 9 },
      },
    ],
  },
]
