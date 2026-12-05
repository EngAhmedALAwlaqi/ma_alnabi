import React, { memo, useState } from "react";
import {
  Animated,
  FlatList,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals } from "../utils/arabicNumerals";
import { COLORS } from "../constants/theme";
import { OpacityPressable } from "../components/ui";

/* ══════════════════════════════════════════════
   أذكار الصباح كاملة موثقة من السنة الشريفة وحصن المسلم
══════════════════════════════════════════════ */

export interface DhikrItem {
  id: number;
  text: string;
  count: number;
  source: string;
  benefit: string;
}

const MORNING_ADHKAR: DhikrItem[] = [
  {
    id: 1,
    text: "﴿اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ﴾ [آية الكرسي - البقرة: ٢٥٥]",
    count: 1,
    source: "صحيح الترغيب والترهيب",
    benefit: "من قالها حين يُصبح أُجير من الجن حتى يُمسي، ومَن قالها حين يُمسي أُجير منهم حتى يُصبح.",
  },
  {
    id: 2,
    text: "قُلْ هُوَ اللَّهُ أَحَدٌ ﴿١﴾ اللَّهُ الصَّمَدُ ﴿٢﴾ لَمْ يَلِدْ وَلَمْ يُولَدْ ﴿٣﴾ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ ﴿٤﴾ [سورة الإخلاص]",
    count: 3,
    source: "سنن أبي داود والترمذي",
    benefit: "من قرأها مع المعوذتين ثلاثاً حين يصبح وحين يمسي كفَته من كل شيء.",
  },
  {
    id: 3,
    text: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ﴿١﴾ مِن شَرِّ مَا خَلَقَ ﴿٢﴾ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ﴿٣﴾ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ﴿٤﴾ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ ﴿٥﴾ [سورة الفلق]",
    count: 3,
    source: "سنن أبي داود والترمذي",
    benefit: "حفظ ووقاية وحرز من كل شر وحسد وسحر.",
  },
  {
    id: 4,
    text: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ ﴿١﴾ مَلِكِ النَّاسِ ﴿٢﴾ إِلَٰهِ النَّاسِ ﴿٣﴾ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ﴿٤﴾ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ﴿٥﴾ مِنَ الْجِنَّةِ وَالنَّاسِ ﴿٦﴾ [سورة الناس]",
    count: 3,
    source: "سنن أبي داود والترمذي",
    benefit: "الاستعاذة برب الناس من وساوس الشياطين وشرور الإنس والجن.",
  },
  {
    id: 5,
    text: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إِلاَّ اللهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ.",
    count: 1,
    source: "صحيح مسلم",
    benefit: "استفتاح اليوم بتوحيد الله والتعوذ من الكسل وعذاب القبر والنار.",
  },
  {
    id: 6,
    text: "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ.",
    count: 1,
    source: "سنن الترمذي وصحيح الأدب المفرد",
    benefit: "إقرار بنعمة الحياة والإحياء والتسليم الكامل لله واليقين بالنشور والبعث.",
  },
  {
    id: 7,
    text: "اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ.",
    count: 1,
    source: "صحيح البخاري",
    benefit: "سيد الاستغفار، من قالها موقناً بها حين يصبح فمات من يومه قبل أن يمسي فهو من أهل الجنة.",
  },
  {
    id: 8,
    text: "اللَّهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلاَئِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللهُ لاَ إِلَهَ إِلاَّ أَنْتَ وَحْدَكَ لاَ شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ.",
    count: 4,
    source: "سنن أبي داود وصحيح الترغيب",
    benefit: "من قالها حين يصبح أو يمسي أربع مرات أعتقه الله من النار.",
  },
  {
    id: 9,
    text: "اللَّهُمَّ مَا أَصْبَحَ بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لاَ شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ.",
    count: 1,
    source: "سنن أبي داود والنسائي",
    benefit: "من قالها حين يصبح فقد أدّى شكر يومه، ومن قال مثل ذلك حين يمسي فقد أدى شكر ليلته.",
  },
  {
    id: 10,
    text: "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لاَ إِلَهَ إِلاَّ أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لاَ إِلَهَ إِلاَّ أَنْتَ.",
    count: 3,
    source: "سنن أبي داود وأحمد",
    benefit: "سؤال العافية في الجسد والسمع والبصر، والتعوذ من الكفر والفقر وعذاب القبر.",
  },
  {
    id: 11,
    text: "حَسْبِيَ اللهُ لاَ إِلَهَ إِلاَّ هُوَ، عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.",
    count: 7,
    source: "سنن أبي داود",
    benefit: "من قالها سبع مرات حين يصبح وحين يمسي كفاه الله ما أهمه من أمر الدنيا والآخرة.",
  },
  {
    id: 12,
    text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي، وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ، وَمِنْ خَلْفِي، وَعَنْ يَمِينِي، وَعَنْ شِمَالِي، وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي.",
    count: 1,
    source: "سنن أبي داود وابن ماجه",
    benefit: "دعاء جامع للأمان التام والحفظ من الجهات الست والعافية في الدين والدنيا.",
  },
  {
    id: 13,
    text: "اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ، فَاطِرَ السَّمَاوَاتِ وَالأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ.",
    count: 1,
    source: "سنن الترمذي وأبو داود",
    benefit: "تحصين من نزغات النفس والشيطان ووقاية من إيذاء النفس أو إيذاء المسلمين.",
  },
  {
    id: 14,
    text: "بِسْمِ اللهِ الَّذِي لاَ يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلاَ فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.",
    count: 3,
    source: "سنن أبي داود والترمذي",
    benefit: "من قالها ثلاثاً إذا أصبح وثلاثاً إذا أمسى لم يضره شيء.",
  },
  {
    id: 15,
    text: "رَضِيتُ بِاللهِ رَبًّا، وَبِالإِسْلاَمِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا.",
    count: 3,
    source: "مسند أحمد وسنن أبي داود",
    benefit: "من قالها ثلاثاً حين يصبح وثلاثاً حين يمسي كان حقاً على الله أن يرضيه يوم القيامة.",
  },
  {
    id: 16,
    text: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلاَ تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ.",
    count: 1,
    source: "المستدرك للحاكم وصحيح الترغيب",
    benefit: "طلب الغوث من الحي القيوم في إصلاح سائر الشؤون دون الاتكال على النفس.",
  },
  {
    id: 17,
    text: "أَصْبَحْنَا عَلَى فِطْرَةِ الإِسْلاَمِ، وَعَلَى كَلِمَةِ الإِخْلاَصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ ﷺ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ.",
    count: 1,
    source: "مسند أحمد وصحيح الجامع",
    benefit: "تجديد العهد على التوحيد الخالص وفطرة الإسلام وسنة النبي ﷺ وملة إبراهيم عليه السلام.",
  },
  {
    id: 18,
    text: "سُبْحَانَ اللهِ وَبِحَمْدِهِ: عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ.",
    count: 3,
    source: "صحيح مسلم",
    benefit: "تعدل ساعات طويلة من الذكر، قالها النبي ﷺ لأم المؤمنين جويرية رضي الله عنها.",
  },
  {
    id: 19,
    text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلاً مُتَقَبَّلاً.",
    count: 1,
    source: "سنن ابن ماجه",
    benefit: "كان النبي ﷺ يقولها إذا صلى الصبح حين يسلم، دعاء بالخيرات الثلاث الكبرى.",
  },
  {
    id: 20,
    text: "سُبْحَانَ اللهِ وَبِحَمْدِهِ.",
    count: 100,
    source: "صحيح مسلم",
    benefit: "من قالها مائة مرة حين يصبح وحين يمسي لم يأتِ أحد يوم القيامة بأفضل مما جاء به إلا أحد قال مثل ما قال أو زاد.",
  },
  {
    id: 21,
    text: "لاَ إِلَهَ إِلاَّ اللهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.",
    count: 100,
    source: "صحيح البخاري ومسلم",
    benefit: "كانت له عدل عشر رقاب، وكُتبت له مائة حسنة، ومُحيت عنه مائة سيئة، وكانت له حرزاً من الشيطان يومه ذلك.",
  },
  {
    id: 22,
    text: "أَسْتَغْفِرُ اللهَ وَأَتُوبُ إِلَيْهِ.",
    count: 100,
    source: "صحيح البخاري ومسلم",
    benefit: "اتباع هدي النبي ﷺ في كثرة الاستغفار والتوبة، ومغفرة الذنوب وانشراح الصدر.",
  },
  {
    id: 23,
    text: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ.",
    count: 10,
    source: "رواه الطبراني وحسنه الألباني",
    benefit: "من صلى عليّ حين يصبح عشراً وحين يمسي عشراً أدركته شفاعتي يوم القيامة.",
  },
];

/* ══════════════════════════════════════════════
   أذكار المساء كاملة موثقة من السنة الشريفة وحصن المسلم
══════════════════════════════════════════════ */

const EVENING_ADHKAR: DhikrItem[] = [
  {
    id: 1,
    text: "﴿اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ﴾ [آية الكرسي - البقرة: ٢٥٥]",
    count: 1,
    source: "صحيح الترغيب والترهيب",
    benefit: "من قالها حين يمسي أُجير من الشياطين والجن حتى يصبح.",
  },
  {
    id: 2,
    text: "آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِّن رُّسُلِهِ ۚ وَقَالُوا سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ ﴿٢٨٥﴾ لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنتَ مَوْلَانَا فَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ ﴿٢٨٦﴾ [البقرة: ٢٨٥-٢٨٦]",
    count: 1,
    source: "صحيح البخاري ومسلم",
    benefit: "من قرأهما في ليلة كفتاه (أي كفتاه من كل سوء ومكروه، وقيل كفتاه عن قيام الليل).",
  },
  {
    id: 3,
    text: "قُلْ هُوَ اللَّهُ أَحَدٌ ﴿١﴾ اللَّهُ الصَّمَدُ ﴿٢﴾ لَمْ يَلِدْ وَلَمْ يُولَدْ ﴿٣﴾ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ ﴿٤﴾ [سورة الإخلاص]",
    count: 3,
    source: "سنن أبي داود والترمذي",
    benefit: "من قرأها مع المعوذتين ثلاثاً حين يمسي كفته من كل شيء.",
  },
  {
    id: 4,
    text: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ﴿١﴾ مِن شَرِّ مَا خَلَقَ ﴿٢﴾ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ﴿٣﴾ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ﴿٤﴾ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ ﴿٥﴾ [سورة الفلق]",
    count: 3,
    source: "سنن أبي داود والترمذي",
    benefit: "حفظ من ظلمة الليل ومن شر كل حاسد وساحر.",
  },
  {
    id: 5,
    text: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ ﴿١﴾ مَلِكِ النَّاسِ ﴿٢﴾ إِلَٰهِ النَّاسِ ﴿٣﴾ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ﴿٤﴾ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ﴿٥﴾ مِنَ الْجِنَّةِ وَالنَّاسِ ﴿٦﴾ [سورة الناس]",
    count: 3,
    source: "سنن أبي داود والترمذي",
    benefit: "تحصين من وساوس الليل ومكر الشياطين وطوارق السوء.",
  },
  {
    id: 6,
    text: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إِلاَّ اللهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ.",
    count: 1,
    source: "صحيح مسلم",
    benefit: "استفتاح المساء بحمد الله وطلب خير الليلة والتعوذ من شرورها وعذاب النار والقبر.",
  },
  {
    id: 7,
    text: "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ.",
    count: 1,
    source: "سنن الترمذي",
    benefit: "استشعار أن المساء والصباح والحياة والموت بيد الله، وأن المصير والرجوع إليه سبحانه.",
  },
  {
    id: 8,
    text: "اللَّهُمَّ أَنْتَ رَبِّي لاَ إِلَهَ إِلاَّ أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عهدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لاَ يَغْفِرُ الذُّنُوبَ إِلاَّ أَنْتَ.",
    count: 1,
    source: "صحيح البخاري",
    benefit: "سيد الاستغفار، من قالها موقناً بها حين يمسي فمات من ليلته قبل أن يصبح دخل الجنة.",
  },
  {
    id: 9,
    text: "اللَّهُمَّ إِنِّي أَمْسَيْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلاَئِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللهُ لاَ إِلَهَ إِلاَّ أَنْتَ وَحْدَكَ لاَ شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ.",
    count: 4,
    source: "سنن أبي داود وصحيح الترغيب",
    benefit: "من قالها أربع مرات حين يمسي أعتقه الله من النار.",
  },
  {
    id: 10,
    text: "اللَّهُمَّ مَا أَمْسَى بِي مِنْ نِعْمَةٍ أَوْ بِأَحَدٍ مِنْ خَلْقِكَ فَمِنْكَ وَحْدَكَ لاَ شَرِيكَ لَكَ، فَلَكَ الْحَمْدُ وَلَكَ الشُّكْرُ.",
    count: 1,
    source: "سنن أبي داود والنسائي",
    benefit: "من قالها حين يمسي فقد أدى شكر ليلته.",
  },
  {
    id: 11,
    text: "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي، لاَ إِلَهَ إِلاَّ أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لاَ إِلَهَ إِلاَّ أَنْتَ.",
    count: 3,
    source: "سنن أبي داود وأحمد",
    benefit: "سؤال العافية التامة ودفع الفقر والكفر وعذاب القبر.",
  },
  {
    id: 12,
    text: "حَسْبِيَ اللهُ لاَ إِلَهَ إِلاَّ هُوَ، عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ.",
    count: 7,
    source: "سنن أبي داود",
    benefit: "من قالها سبع مرات حين يمسي كفاه الله ما أهمه من أمر الدنيا والآخرة.",
  },
  {
    id: 13,
    text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي، وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ، وَمِنْ خَلْفِي، وَعَنْ يَمِينِي، وَعَنْ شِمَالِي، وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي.",
    count: 1,
    source: "سنن أبي داود وابن ماجه",
    benefit: "أعظم أدعية العافية والأمان الشامل في الليل من كل المباغتات والشرور.",
  },
  {
    id: 14,
    text: "اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ، فَاطِرَ السَّمَاوَاتِ وَالأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لاَ إِلَهَ إِلاَّ أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ، وَأَنْ أَقْتَرِفَ عَلَى نَفْسِي سُوءًا أَوْ أَجُرَّهُ إِلَى مُسْلِمٍ.",
    count: 1,
    source: "سنن الترمذي وأبو داود",
    benefit: "استعاذة من شرور النفس والهوى ووساوس الشيطان بالليل.",
  },
  {
    id: 15,
    text: "بِسْمِ اللهِ الَّذِي لاَ يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الأَرْضِ وَلاَ فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ.",
    count: 3,
    source: "سنن أبي داود والترمذي",
    benefit: "من قالها ثلاثاً إذا أمسى لم تصبه فجأة بلاء حتى يصبح.",
  },
  {
    id: 16,
    text: "رَضِيتُ بِاللهِ رَبًّا، وَبِالإِسْلاَمِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا.",
    count: 3,
    source: "مسند أحمد وأبو داود",
    benefit: "من قالها حين يمسي كان حقاً على الله أن يرضيه يوم القيامة.",
  },
  {
    id: 17,
    text: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلاَ تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ.",
    count: 1,
    source: "المستدرك وصحيح الترغيب",
    benefit: "التبرؤ من الحول والقوة والاستغاثة بالله العظيم.",
  },
  {
    id: 18,
    text: "أَمْسَيْنَا عَلَى فِطْرَةِ الإِسْلاَمِ، وَعَلَى كَلِمَةِ الإِخْلاَصِ، وَعَلَى دِينِ نَبِيِّنَا مُحَمَّدٍ ﷺ، وَعَلَى مِلَّةِ أَبِينَا إِبْرَاهِيمَ حَنِيفًا مُسْلِمًا وَمَا كَانَ مِنَ الْمُشْرِكِينَ.",
    count: 1,
    source: "مسند أحمد",
    benefit: "المبيت على فطرة التوحيد والإسلام وسنة الحبيب المصطفى ﷺ.",
  },
  {
    id: 19,
    text: "أَعُوذُ بِكَلِمَاتِ اللهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.",
    count: 3,
    source: "صحيح مسلم والترمذي",
    benefit: "من قالها حين يمسي ثلاث مرات لم تضره حُمة تلك الليلة (أي سم ذوات السموم والعقارب) ولا شرور المخلوقات.",
  },
  {
    id: 20,
    text: "سُبْحَانَ اللهِ وَبِحَمْدِهِ.",
    count: 100,
    source: "صحيح مسلم",
    benefit: "حط الخطايا والذنوب والرفعة في درجات الجنة.",
  },
  {
    id: 21,
    text: "لاَ إِلَهَ إِلاَّ اللهُ وَحْدَهُ لاَ شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ.",
    count: 100,
    source: "صحيح البخاري ومسلم",
    benefit: "حرز من الشيطان ومائة حسنة ومحو مائة سيئة وعدل عشر رقاب.",
  },
  {
    id: 22,
    text: "أَسْتَغْفِرُ اللهَ وَأَتُوبُ إِلَيْهِ.",
    count: 100,
    source: "صحيح البخاري ومسلم",
    benefit: "تطهير الصحيفة في ختام اليوم والاستعداد للقاء الله.",
  },
  {
    id: 23,
    text: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ.",
    count: 10,
    source: "رواه الطبراني وحسنه الألباني",
    benefit: "إدراك شفاعة النبي المصطفى ﷺ يوم القيامة.",
  },
];

type TabType = "morning" | "evening";

interface TabConfig {
  key: TabType;
  label: string;
  subLabel: string;
  icon: "sunny" | "moon";
  color: string;
}

const TABS: TabConfig[] = [
  {
    key: "morning",
    label: "أذكار الصباح",
    subLabel: "من الفجر حتى الشروق أو الضحى",
    icon: "sunny",
    color: COLORS.goldDark,
  },
  {
    key: "evening",
    label: "أذكار المساء",
    subLabel: "من العصر حتى غروب الشمس أو الليل",
    icon: "moon",
    color: COLORS.brandSoft,
  },
];

const DATA_MAP: Record<TabType, DhikrItem[]> = {
  morning: MORNING_ADHKAR,
  evening: EVENING_ADHKAR,
};

/* ══════════════════════════════════════════════
   الشاشة الرئيسية
══════════════════════════════════════════════ */

/* بطاقة الذكر: النص كاملاً دائماً، والضغط على البطاقة نفسها يسجّل القراءة (أو يعدّ مرة إذا الذكر يتكرر).
   فضل الذكر خلف زر اللمبة في الزاوية العلوية اليسرى */
interface AdhkarItemProps {
  item: DhikrItem;
  index: number;
  current: number;
  onCount: (id: number, maxCount: number) => void;
}

const AdhkarItem = memo(function AdhkarItem({ item, index, current, onCount }: AdhkarItemProps) {
  const [scaleAnim] = useState(() => new Animated.Value(1));
  const [showBenefit, setShowBenefit] = useState(false);
  const done = current >= item.count;
  const handlePress = () => {
    if (done) return;
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.97, duration: 70, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 90, useNativeDriver: true }),
    ]).start();
    onCount(item.id, item.count);
  };
  const toggleBenefit = () => {
    Haptics.selectionAsync().catch(() => {});
    setShowBenefit((v) => !v);
  };
  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityState={{ checked: done }}
        accessibilityLabel={`${item.text}${done ? "، مكتمل" : ""}`}
        accessibilityHint={done ? undefined : item.count === 1 ? "اضغط بعد القراءة لتسجيلها" : "اضغط مع كل مرة تقرؤه"}
        style={[styles.card, done && styles.cardDone]}
      >
        {/* رقم الذكر */}
        <View style={[styles.numBadge, done && styles.numBadgeDone]}>
          {done ? (
            <Ionicons name="checkmark" size={14} color={COLORS.surface} />
          ) : (
            <Text style={styles.numText}>{toArabicNumerals(index + 1)}</Text>
          )}
        </View>

        <View style={styles.cardBody}>
          {/* نص الذكر كاملاً بلا اختصار */}
          <Text style={[styles.dhikrText, done && styles.dhikrTextDone]}>{item.text}</Text>

          {showBenefit ? (
            <View style={styles.detailsBox}>
              <Text style={styles.detailTitle}>فضل الذكر</Text>
              <Text style={styles.detailText}>{item.benefit}</Text>
            </View>
          ) : null}

          {/* العدّاد يميناً تحت الإبهام، والمصدر يساراً */}
          <View style={styles.cardFooter}>
            <View style={[styles.countBtn, done && styles.countBtnDone]}>
              {done ? (
                <View style={styles.countBtnInner}>
                  <Ionicons name="checkmark-circle" size={14} color={COLORS.surface} />
                  <Text style={styles.countBtnTextDone}>مكتمل</Text>
                </View>
              ) : (
                <Text style={styles.countBtnText}>
                  {item.count === 1 ? "اضغط بعد القراءة" : `${toArabicNumerals(current)} من ${toArabicNumerals(item.count)}`}
                </Text>
              )}
            </View>
            <Text style={styles.sourceMini} numberOfLines={2}>{item.source}</Text>
          </View>
        </View>

        {/* زر فضل الذكر (أعلى اليسار) */}
        <Pressable
          onPress={toggleBenefit}
          accessibilityRole="button"
          accessibilityState={{ expanded: showBenefit }}
          accessibilityLabel={showBenefit ? "إخفاء فضل الذكر" : "فضل الذكر"}
          hitSlop={8}
          style={[styles.bulbBtn, showBenefit && styles.bulbBtnOn]}
        >
          <Ionicons name={showBenefit ? "bulb" : "bulb-outline"} size={16} color={COLORS.goldInk} />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
});

export default function AdhkarScreen() {
  const hour = new Date().getHours();
  // الصباح من الفجر (الساعة ٤ فجراً حتى ٤ عصراً)، والمساء من بعد العصر
  const defaultTab: TabType = hour >= 4 && hour < 16 ? "morning" : "evening";
  const [activeTab, setActiveTab] = useState<TabType>(defaultTab);
  const [counts, setCounts] = useState<Record<string, number>>({});

  const adhkar = DATA_MAP[activeTab];
  const activeTabConfig = TABS.find((t) => t.key === activeTab)!;

  const getKey = (id: number) => `${activeTab}_${id}`;

  const handleCount = (id: number, maxCount: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const key = getKey(id);
    const current = counts[key] ?? 0;
    if (current < maxCount) {
      setCounts((prev) => ({ ...prev, [key]: current + 1 }));
    }
  };

  const getCount = (id: number) => counts[getKey(id)] ?? 0;
  const isCompleted = (id: number, max: number) => getCount(id) >= max;
  const completedCount = adhkar.filter((a) => isCompleted(a.id, a.count)).length;

  const handleTabSwitch = (tab: TabType) => {
    Haptics.selectionAsync().catch(() => {});
    setActiveTab(tab);
  };

  const handleResetCurrentTab = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    setCounts((prev) => {
      const updated = { ...prev };
      adhkar.forEach((item) => {
        delete updated[getKey(item.id)];
      });
      return updated;
    });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      {/* ══ الهيدر ══ */}
      <View style={styles.header}>
        <OpacityPressable accessibilityRole="button" onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="chevron-forward" size={22} color={COLORS.brandMid} />
        </OpacityPressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>الأذكار اليومية</Text>
          <Text style={styles.headerSub}>
            {toArabicNumerals(completedCount)} من {toArabicNumerals(adhkar.length)} مكتمل
          </Text>
        </View>

        <OpacityPressable accessibilityRole="button"
          onPress={handleResetCurrentTab}
          style={styles.resetBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="refresh" size={18} color={COLORS.textMid} />
        </OpacityPressable>
      </View>

      {/* ══ التبويبان: أذكار الصباح والمساء فقط ══ */}
      <View style={styles.tabsContainer}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <OpacityPressable accessibilityRole="button"
              key={tab.key}
              style={[styles.tab, isActive && styles.tabActive]}
              onPress={() => handleTabSwitch(tab.key)}
              activeOpacity={0.8}
            >
              <Ionicons
                name={tab.icon}
                size={16}
                color={isActive ? COLORS.surface : tab.color}
              />
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </OpacityPressable>
          );
        })}
      </View>

      {/* ══ شريط التقدم الفاخر ══ */}
      <View style={styles.progressCard}>
        <View style={styles.progressRow}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${(completedCount / adhkar.length) * 100}%`,
                  backgroundColor: activeTabConfig.color,
                },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {toArabicNumerals(Math.round((completedCount / adhkar.length) * 100))}٪
          </Text>
        </View>
        <Text style={styles.timingHintText}>{activeTabConfig.subLabel}</Text>
      </View>

      {/* ══ قائمة الأذكار الكاملة ══ */}
      <FlatList
        data={adhkar}
        keyExtractor={(item) => `${activeTab}_${item.id}`}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <AdhkarItem
            item={item}
            index={index}
            current={getCount(item.id)}
            onCount={handleCount}
          />
        )}
      />
    </SafeAreaView>
  );
}

/* ══════════════════════════════════════════════
   الأنماط
══════════════════════════════════════════════ */

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },

  /* الهيدر */
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.beige,
    alignItems: "center",
    justifyContent: "center",
  },
  resetBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.beige,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: { flex: 1, alignItems: "center" },
  headerTitle: {
    color: COLORS.brandDeep,
    fontSize: 20,
    fontFamily: FONTS.extraBold,
    textAlign: "center",
  },
  headerSub: {
    color: COLORS.textMid,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
    marginTop: 2,
  },

  /* التبويبان */
  tabsContainer: {
    flexDirection: "row-reverse",
    backgroundColor: COLORS.borderSoft,
    borderRadius: 16,
    marginHorizontal: 16,
    padding: 4,
    marginBottom: 8,
  },
  tab: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 12,
    gap: 8,
  },
  tabActive: {
    backgroundColor: COLORS.textPrimary,
    shadowColor: COLORS.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  tabText: {
    color: COLORS.textMid,
    fontSize: 14,
    fontFamily: FONTS.bold,
  },
  tabTextActive: {
    color: COLORS.surface,
  },

  /* شريط التقدم الفاخر */
  progressCard: {
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  progressRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
  },
  progressBar: {
    flex: 1,
    flexDirection: "row-reverse", // يمتلئ من اليمين إلى اليسار
    height: 6,
    backgroundColor: COLORS.beige,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressText: {
    color: COLORS.brandDeep,
    fontSize: 12,
    fontFamily: FONTS.bold,
    minWidth: 32,
    textAlign: "left",
  },
  timingHintText: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontFamily: FONTS.regular,
    textAlign: "right",
    marginTop: 4,
  },

  /* قائمة الأذكار */
  list: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    gap: 12,
  },
  card: {
    flexDirection: "row-reverse",
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    shadowColor: COLORS.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    gap: 12,
  },
  cardDone: {
    backgroundColor: COLORS.surfaceWarm,
    borderColor: COLORS.gold,
  },
  numBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.beige,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  numBadgeDone: {
    backgroundColor: COLORS.gold,
  },
  numText: {
    color: COLORS.textMid,
    fontSize: 12,
    fontFamily: FONTS.bold,
  },
  cardBody: {
    flex: 1,
  },
  dhikrText: {
    color: COLORS.brandDeep,
    fontSize: 15,
    fontFamily: FONTS.regular,
    lineHeight: 28,
    // ضبط السطر من الطرفين حتى لا يبقى فراغ في يسار الأسطر
    textAlign: "justify",
    writingDirection: "rtl",
  },
  dhikrTextDone: {
    color: COLORS.textMid,
  },

  /* زر فضل الذكر وصندوقه */
  bulbBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.goldTint,
    alignItems: "center",
    justifyContent: "center",
  },
  bulbBtnOn: { backgroundColor: COLORS.goldTintStrong },
  detailsBox: { marginTop: 10, padding: 12, borderRadius: 12, backgroundColor: COLORS.goldTint, gap: 4 },
  detailTitle: { color: COLORS.goldDeep, fontSize: 12.5, fontFamily: FONTS.bold, textAlign: "right" },
  detailText: {
    flex: 1,
    color: COLORS.brandSoft,
    fontSize: 12.5,
    fontFamily: FONTS.regular,
    lineHeight: 19,
    textAlign: "right",
  },

  /* الفوتر وزر العد */
  cardFooter: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 12,
  },
  sourceMini: {
    flex: 1,
    textAlign: "left",
    color: COLORS.textMuted,
    fontSize: 11,
    fontFamily: FONTS.regular,
  },
  countBtn: {
    backgroundColor: COLORS.textOnDark,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 18,
    minHeight: 44,
    justifyContent: "center",
    borderRadius: 22,
  },
  countBtnDone: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  countBtnInner: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
  },
  countBtnText: {
    color: COLORS.goldDeep,
    fontSize: 14,
    fontFamily: FONTS.bold,
  },
  countBtnTextDone: {
    color: COLORS.surface,
    fontSize: 12,
    fontFamily: FONTS.bold,
  },
});
