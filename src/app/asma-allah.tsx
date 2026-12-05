import React, { memo, useEffect, useMemo, useState } from "react";
import {
  Animated,
  Easing,
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import { FONTS } from "../constants/fonts";
import { toArabicNumerals } from "../utils/arabicNumerals";
import { IslamicWatermark } from "../components/IslamicWatermark";

import { useUser } from "../store/UserStore";
import { FadeInView, useReducedMotion, OpacityPressable } from "../components/ui";
import { COLORS } from "../constants/theme";

export interface AsmaItem {
  id: number;
  name: string;
  meaning: string;
  reflection: string;
  dua: string;
  category: "mercy" | "majesty" | "provision" | "wisdom";
}

const ASMA_ALLAH: AsmaItem[] = [
  {
    id: 1,
    name: "الله",
    meaning: "الاسم الأعظم الجامع لجميع صفات الكمال والجلال والجمال، المألوه المستحق للعبادة وحده.",
    reflection: "استشعر أن كل نعمة في حياتك هي من الله وحده، وافرغ قلبك من التعلق بغيره.",
    dua: "اللهم إني أسألك بأنك أنت الله الأحد الصمد الذي لم يلد ولم يولد ولم يكن له كفواً أحد.",
    category: "majesty",
  },
  {
    id: 2,
    name: "الرَّحْمَنُ",
    meaning: "ذو الرحمة الشاملة الواسعة التي وسعت كل شيء في الكون من مؤمن وكافر وبر وفاجر.",
    reflection: "كن رحيماً بالخلق في تعاملك، فالراحمون يرحمهم الرحمن تبارك وتعالى.",
    dua: "يا رحمن ارحم ضعفي وتولّ أمري وأصلح لي شأني كله.",
    category: "mercy",
  },
  {
    id: 3,
    name: "الرَّحِيمُ",
    meaning: "المنعم برحمته الخاصة على عباده المؤمنين هداية وتوفيقاً في الدنيا، ومغفرة وجنة في الآخرة.",
    reflection: "اجتهد في طاعة الله لتنال رحمة الله الخاصة التي وعد بها عباده الصالحين.",
    dua: "اللهم يا رحيم ارحمني برحمة تغنيني بها عن رحمة من سواك.",
    category: "mercy",
  },
  {
    id: 4,
    name: "الْمَلِكُ",
    meaning: "المتصرّف في ملكه كيف يشاء، له السلطان المطلق وتخضع له جميع المخلوقات.",
    reflection: "اعلم أن ملك الدنيا زائل، فلا تخف إلا من ملك الملوك الحقيقي سبحانه.",
    dua: "اللهم مالك الملك تؤتي الملك من تشاء وتنزع الملك ممن تشاء.",
    category: "majesty",
  },
  {
    id: 5,
    name: "الْقُدُّوسُ",
    meaning: "المنزّه والمطهر عن كل نقص وعيب، والمقدس بما يليق بجلاله وكماله.",
    reflection: "طهّر قلبك ولسانك وجوارحك من المعاصي والآثام تعظيماً للقدوس.",
    dua: "سبوح قدوس رب الملائكة والروح، نقّ قلبي من الخطايا والذنوب.",
    category: "majesty",
  },
  {
    id: 6,
    name: "السَّلاَمُ",
    meaning: "الذي سلم من كل عيب ونقص، ومنه ينبع السلام والأمان في الدنيا والآخرة.",
    reflection: "انشر السلام والاطمئنان بين الناس، وكن سليم الصدر لا تحمل غلاً لأحد.",
    dua: "اللهم أنت السلام ومنك السلام تباركت يا ذا الجلال والإكرام.",
    category: "mercy",
  },
  {
    id: 7,
    name: "الْمُؤْمِنُ",
    meaning: "المصدق لرسله بالمعجزات، والذي يؤمّن عباده من الخوف والظلم والعذاب.",
    reflection: "عش في أمان الله وتوكل عليه، ولا تدع القلق والخوف يسيطر على روحك.",
    dua: "اللهم آمن روعاتي، واستر عوراتي، واقضِ ديني، وتولَّ أمري.",
    category: "mercy",
  },
  {
    id: 8,
    name: "الْمُهَيْمِنُ",
    meaning: "الرقيب الشاهد على كل حركة وسكنة، الحافظ لأعمال العباد والمحيط بهم.",
    reflection: "راقب الله في خلوتك وسرك كما تراقبه في علانيتك فإنه مطلع عليك.",
    dua: "يا مهيمن احفظني بحفظك واكلأني برعايتك ولا تكلني إلى نفسي طرفة عين.",
    category: "majesty",
  },
  {
    id: 9,
    name: "الْعَزِيزُ",
    meaning: "القوي القاهر الذي لا يُغلب، وله العزة جميعاً في السماوات والأرض.",
    reflection: "اطلب العزة بطاعة الله، فمن اعتز بغير الله ذل.",
    dua: "اللهم يا عزيز أعزني بطاعتك، ولا تذلني بمعصيتك.",
    category: "majesty",
  },
  {
    id: 10,
    name: "الْجَبَّارُ",
    meaning: "الذي يجبر كسير القلوب، ويصلح شأن عباده، والقاهر لكل متكبر عنيد.",
    reflection: "إذا ضاقت بك السبل وانكسر خاطرك، فالجأ إلى الجبار يجبر قلبك بلطفه.",
    dua: "اللهم يا جابر المنكسرين اجبر كسري وعوض صبري خيراً وبشرني بما يسعدني.",
    category: "mercy",
  },
  {
    id: 11,
    name: "الْمُتَكَبِّرُ",
    meaning: "المتعالي عن كل سوء ونقص، صاحب الكبرياء والعظمة اللائقة به سبحانه.",
    reflection: "تواضع لخلق الله، فإن الكبرياء رداء الله فمن نازعه إياه قصمه.",
    dua: "يا متعالياً في عظمته، قني شر الكبر وحلّني بحلية التواضع.",
    category: "majesty",
  },
  {
    id: 12,
    name: "الْخَالِقُ",
    meaning: "المبدع والموجد للأشياء من العدم على غير مثال سابق بتقدير محكم.",
    reflection: "تأمل في دقة خلقك وخلق الكون لتزداد إيماناً بقدرة الخالق العظيم.",
    dua: "يا خالق السماوات والأرض، أحسن خُلقي كما أحسنت خَلقي.",
    category: "wisdom",
  },
  {
    id: 13,
    name: "الْبَارِئُ",
    meaning: "الذي يبرز ما قدّره في علمه إلى الوجود متناسقاً وخالياً من أي تنافر.",
    reflection: "ارضَ بما قسمه الله لك من صورة ورزق، فكل خلقه بقدر وحكمة.",
    dua: "سبحان البارئ المصور، لا إله إلا أنت أستغفرك وأتوب إليك.",
    category: "wisdom",
  },
  {
    id: 14,
    name: "الْمُصَوِّرُ",
    meaning: "الذي أعطى كل مخلوق صورته وهيئته المميزة التي تلائم وظيفته.",
    reflection: "احمد الله على كمال خلقتك ونعمة الحواس التي أعطاك إياها.",
    dua: "اللهم صوّر قلبي على حبك وهداك وثبتني على صراطك المستقيم.",
    category: "wisdom",
  },
  {
    id: 15,
    name: "الْغَفَّارُ",
    meaning: "الذي يستر الذنوب مرة تلو أخرى ويتجاوز عن الزلات إذا تاب العبد وأناب.",
    reflection: "لا تيأس من رحمة الله ومغفرته مهما كثرت ذنوبك، وبادر بالتوبة الصادقة.",
    dua: "أستغفر الله الغفار من كل ذنب عظيم، وأتوب إليه توبة عبد منيب.",
    category: "mercy",
  },
  {
    id: 16,
    name: "الْقَهَّارُ",
    meaning: "الغالب لكل شيء، الذي خضعت له الرقاب وذلت لعظمته الخلائق.",
    reflection: "استحضر قهر الله وقدرته عند مواجهة أي ظالم أو صعوبة في الحياة.",
    dua: "يا قهار اقهر هوى نفسي وشيطاني، وانصرني على من عاداني بالحق.",
    category: "majesty",
  },
  {
    id: 17,
    name: "الْوَهَّابُ",
    meaning: "الكثير العطايا والهبات بلا مقابل ولا مسألة سابقة من العباد.",
    reflection: "اسأل الله الهداية والذرية الصالحة والرزق الطيب بيقين أنه الوهاب.",
    dua: "رَبَّنَا لاَ تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً إِنَّكَ أَنتَ الْوَهَّابُ.",
    category: "provision",
  },
  {
    id: 18,
    name: "الرَّزَّاقُ",
    meaning: "المتكفل بأقوات العباد كلهم، يسوق الرزق للضعيف والقوي في حينه.",
    reflection: "اطمئن على رزقك ولا تطلبه بمعصية، فالرزق مكتوب ومحفوظ عند الرزاق.",
    dua: "اللهم يا رزاق ارزقني رزقاً واسعاً حلالاً طيباً مباركاً فيه.",
    category: "provision",
  },
  {
    id: 19,
    name: "الْفَتَّاحُ",
    meaning: "الذي يفتح أبواب الخير والرحمة، ويحكم بين عباده بالعدل والقسط.",
    reflection: "إذا أغلقت في وجهك الأبواب فاقصد الفتاح فإنه يفتح ما أُغلق بلطفه.",
    dua: "اللهم افتح لي أبواب رحمتك ورزقك ويسر لي كل أمر عسير.",
    category: "provision",
  },
  {
    id: 20,
    name: "الْعَلِيمُ",
    meaning: "المحيط بكل شيء ظاهراً وباطناً، ما كان وما يكون وما لم يكن لو كان كيف يكون.",
    reflection: "اجعل يقينك بعلم الله مانعاً لك من معصيته في السر والعلن.",
    dua: "يا عليم بما في الصدور اهدِ قلبي ونوّر بصيرتي واشرح صدري.",
    category: "wisdom",
  },
  {
    id: 21,
    name: "الْقَابِضُ",
    meaning: "الذي يمسك الرزق والأرواح لحكمة بالغة ومصلحة يعلمها سبحانه.",
    reflection: "إذا شعرت بضيق أو قلة، فاعلم أن وراء المنع حكمة وخيراً لك.",
    dua: "اللهم اقبض عنا كل شر وبلاء، واصرف عنا ما يؤذينا.",
    category: "wisdom",
  },
  {
    id: 22,
    name: "الْبَاسِطُ",
    meaning: "الموسّع للأرزاق والنفوس بالرحمة والبهجة والفضل الوفير.",
    reflection: "اشكر الله في سعة الرزق وافرِح المحتاجين بما بسطه الله لك.",
    dua: "اللهم ابسط علينا من بركاتك ورحمتك وفضلك ورزقك.",
    category: "provision",
  },
  {
    id: 23,
    name: "الْخَافِضُ",
    meaning: "الذي يخفض الجبابرة والمستكبرين ويضع من عصاه وخالف أمره.",
    reflection: "إياك والظلم والغرور، فمن خفضه الله فلن يرفعه أحد.",
    dua: "نعوذ بك اللهم من الخذلان ونسألك السلامة من كل ذنب.",
    category: "majesty",
  },
  {
    id: 24,
    name: "الرَّافِعُ",
    meaning: "الذي يرفع درجات أوليائه وأهل الإيمان والعلم والتقوى في الدارين.",
    reflection: "اطلب الرفعة بالتقوى والتواضع والعلم، فما تواضع أحد لله إلا رفعه.",
    dua: "اللهم ارفع درجتي واغفر ذنبي واجعلني من المقربين إليك.",
    category: "majesty",
  },
  {
    id: 25,
    name: "الْمُعِزُّ",
    meaning: "الذي يهب العزة والكرامة والشرف لمن أقبل عليه واعتصم بهداه.",
    reflection: "العزة الحقيقية في طاعة الله، وكل عزة قائمة على معصية مآلها المذلة.",
    dua: "اللهم أعز الإسلام والمسلمين وأعزني بامتثال أمرك واتباع نبيك.",
    category: "majesty",
  },
  {
    id: 26,
    name: "الْمُذِلُّ",
    meaning: "الذي يُلبس من استكبر عن طاعته لباس المهانة والذلة في الدنيا والآخرة.",
    reflection: "احذر من احتقار الناس أو الغرور، واعتصم بالله من أسباب الذل.",
    dua: "اللهم إني أعوذ بك من الذلة والمسكنة وسوء المنقلب.",
    category: "majesty",
  },
  {
    id: 27,
    name: "السَّمِيعُ",
    meaning: "الذي وسع سمعه كل الأصوات، يسمع دبيب النملة السوداء على الصخرة الملساء في الليلة الظلماء.",
    reflection: "ادعُ الله وأنت موقن أنه يسمع همسك وخلجات فؤادك قبل نطق لسانك.",
    dua: "يا سميع الدعاء استجب لي وعافني واغفر لي ولوالدي وللمؤمنين.",
    category: "wisdom",
  },
  {
    id: 28,
    name: "الْبَصِيرُ",
    meaning: "المطّلع على كل المبصرات والخفايا بدقة متناهية لا تخفى عليه خافية.",
    reflection: "استشعر أن عين الله ترعاك وتراك في كل لحظة، فاستحِ من معصيته.",
    dua: "يا بصير بالأحوال أصلح حالي ووجهني لما يرضيك عني.",
    category: "wisdom",
  },
  {
    id: 29,
    name: "الْحَكَمُ",
    meaning: "القاضي العادل بين العباد الذي لا راد لقضائه ولا معقب لحكمه.",
    reflection: "احكم بالعدل في بيتك وعملك ومع الناس ولا تتبع الهوى.",
    dua: "اللهم يا حكم يا عدل، اهدنا للحق وثبتنا على الصدق والعدل.",
    category: "wisdom",
  },
  {
    id: 30,
    name: "الْعَدْلُ",
    meaning: "المنزّه عن الجور والظلم، يضع كل شيء في موضعه اللائق بكمال حكمته.",
    reflection: "ثق أن الله لا يظلم مثقال ذرة، وأن كل حق سيؤدى إلى أهله.",
    dua: "يا عدل اجعلنا من القائمين بالقسط الشاهدين بالحق.",
    category: "wisdom",
  },
  {
    id: 31,
    name: "اللَّطِيفُ",
    meaning: "البر بعباده الذي يوصل إليهم مصالحهم في ستر وخفاء ولطف لا يهتدون إليه.",
    reflection: "تأمل كيف يسوق الله لك الخير من حيث لا تحتسب ولا تدري بلطفه الخفي.",
    dua: "يا لطيف ألطف بي في تيسير كل عسير، فإن تيسير كل عسير عليك يسير.",
    category: "mercy",
  },
  {
    id: 32,
    name: "الْخَبِيرُ",
    meaning: "العالم ببواطن الأمور وخفايا الصدور وحقائق الأشياء الدقيقة.",
    reflection: "لا تحزن إن أُسيء فهمك من الناس، فالخبير سبحانه يعلم صدق نيتك.",
    dua: "يا خبير بالنفوس نقّ سريرتي واجعلها خيراً من علانيتي.",
    category: "wisdom",
  },
  {
    id: 33,
    name: "الْحَلِيمُ",
    meaning: "الذي لا يعاجل العاصين بالعقوبة، بل يمهلهم ليتوبوا ويرجعوا إليه.",
    reflection: "اقتبس من حلم الله وتحلَّ بالحلم وسعة الصدر مع من يخطئ في حقك.",
    dua: "لا إله إلا الله الحليم الكريم، سبحان الله رب العرش العظيم.",
    category: "mercy",
  },
  {
    id: 34,
    name: "الْعَظِيمُ",
    meaning: "صاحب العظمة والكبرياء في ذاته وصفاته وأفعاله، التي لا تدركها الأبصار.",
    reflection: "عظّم شعائر الله وأوامره في قلبك فإن ذلك من تقوى القلوب.",
    dua: "سبحان ربي العظيم وبحمده، لا إله إلا أنت وحدك لا شريك لك.",
    category: "majesty",
  },
  {
    id: 35,
    name: "الْغَفُورُ",
    meaning: "الذي يستر الذنوب العظام ويتجاوز عنها مهما بلغت لمن استغفره وتاب.",
    reflection: "كلما أذنبت فاستغفر الغفور، فإنه لا يتعاظمه ذنب أن يغفره.",
    dua: "اللهم إنك عفو كريم غفور تحب العفو فاعفُ عني.",
    category: "mercy",
  },
  {
    id: 36,
    name: "الشَّكُورُ",
    meaning: "الذي يجازي على اليسير من العمل الصالح بالكثير من الثواب والنعيم.",
    reflection: "لا تحتقر من المعروف شيئاً ولو ابتسامة، فالشكور ينميه لك.",
    dua: "يا شكور تقبل مني قليل عملي واغفر لي كثير ذنبي وزدني من فضلك.",
    category: "provision",
  },
  {
    id: 37,
    name: "الْعَلِيُّ",
    meaning: "الذي له العلو المطلق علو الذات والقدر والقهر فوق جميع خلقه.",
    reflection: "اطلب معالي الأمور والدرجات العلى بطاعة العلي سبحانه.",
    dua: "سبحان ربي العلي الأعلى، لك الحمد والفضل والثناء الحسن.",
    category: "majesty",
  },
  {
    id: 38,
    name: "الْكَبِيرُ",
    meaning: "الجليل الذي كل شيء دونه صغير حقير، العظيم الذي لا شيء أكبر منه.",
    reflection: "إذا رأيت كبيراً من أمور الدنيا فقل 'الله أكبر' فإن الله أعظم من كل هم.",
    dua: "الله أكبر كبيراً والحمد لله كثيراً وسبحان الله بكرة وأصيلاً.",
    category: "majesty",
  },
  {
    id: 39,
    name: "الْحَفِيظُ",
    meaning: "الذي يحفظ السماوات والأرض وما بينهما، ويحفظ عباده وأعمالهم.",
    reflection: "احفظ الله في أوامره ونواهيه يحفظك في دينك ونفسك وأهلك ومالك.",
    dua: "يا حفيظ احفظني من بين يدي ومن خلفي وعن يميني وعن شمالي.",
    category: "mercy",
  },
  {
    id: 40,
    name: "الْمُقِيتُ",
    meaning: "المتكفل بإيصال الأقوات والأرزاق للأبدان والقلوب وحفظها والشهيد عليها.",
    reflection: "اطلب قوت بدنك وقوت روحك من المقيت وتوكل عليه في كل شأنك.",
    dua: "اللهم قُت قلوبنا بالإيمان واليقين، وأبداننا بالحلال الطيب.",
    category: "provision",
  },
  {
    id: 41,
    name: "الْحَسِيبُ",
    meaning: "الكافي لعباده في جميع شؤونهم، والمحاسب لهم على كل صغيرة وكبيرة.",
    reflection: "قل بقلب صادق 'حسبي الله ونعم الوكيل' فمن كفاه الله كفاه كل شيء.",
    dua: "حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم.",
    category: "mercy",
  },
  {
    id: 42,
    name: "الْجَلِيلُ",
    meaning: "الموصوف بصفات الجلال والعظمة والغنى والكمال المطلق.",
    reflection: "امتلئ قلباً بمهابة الجليل وتوقيره وخشوعاً لعظمته.",
    dua: "يا ذا الجلال والإكرام لك الحمد كما ينبغي لجلال وجهك وعظيم سلطانك.",
    category: "majesty",
  },
  {
    id: 43,
    name: "الْكَرِيمُ",
    meaning: "الكثير الإحسان الذي يعطي بلا مقابل ويتجاوز عن الذنوب ويقبل القليل.",
    reflection: "كن كريماً جواداً مع عباد الله، فإن الكريم يحب الكرماء.",
    dua: "يا كريم أكرم نزلي ووسع مدخلي واجعلني من المكرمين بجنتك.",
    category: "provision",
  },
  {
    id: 44,
    name: "الرَّقِيبُ",
    meaning: "المطلع الحاضر الذي لا يغيب عنه شيء من حركات القلوب والجوارح.",
    reflection: "استحضر مراقبة الرقيب في خلوتك ليعصمك من الزلل والمعصية.",
    dua: "يا رقيب طهّر قلبي من النفاق وعملي من الرياء ولساني من الكذب.",
    category: "wisdom",
  },
  {
    id: 45,
    name: "الْمُجِيبُ",
    meaning: "الذي يقابل الدعاء بالإجابة، والسؤال بالعطاء، والاضطرار بالفرج.",
    reflection: "ادعُ الله بيقين تام بالإجابة، ولا تستعجل فإن المجيب حكيم في عطائه.",
    dua: "يا مجيب دعوة المضطرين أجب دعوتي وفرج كربتي واقضِ حاجتي.",
    category: "mercy",
  },
  {
    id: 46,
    name: "الْوَاسِعُ",
    meaning: "الذي وسع علمه ورحمته ومغفرته وغناه كل شيء في هذا الوجود.",
    reflection: "لا تحصر أملك في ضيق، فخزائن الله واسعة ورحمته تسعك وما حولك.",
    dua: "اللهم يا واسع الفضل والمغفرة وسّع عليّ في ديني ودنياي وآخرتي.",
    category: "provision",
  },
  {
    id: 47,
    name: "الْحَكِيمُ",
    meaning: "الذي يضع الأشياء في مواضعها المتقنة، لا يفعل شيئاً إلا لحكمة بالغة.",
    reflection: "ارضَ بكل قضاء وقدر، فالحكيم لا يقدّر لك إلا ما فيه الخير ولو خفي عليك.",
    dua: "اللهم إني أسألك حكمة تهديني إلى الصواب ورضا بقضائك.",
    category: "wisdom",
  },
  {
    id: 48,
    name: "الْوَدُودُ",
    meaning: "المتحبب إلى عباده بنعمه، المحب لأوليائه، والمحبوب في قلوب المؤمنين.",
    reflection: "اجعل حب الله ورسوله أحب إليك من نفسك ومالك والناس أجمعين.",
    dua: "اللهم إني أسألك حبك وحب من يحبك وحب كل عمل يقربني إلى حبك.",
    category: "mercy",
  },
  {
    id: 49,
    name: "الْمَجِيدُ",
    meaning: "صاحب الشرف والمجد والعلو والثناء الجميل والكرم الفائض.",
    reflection: "مجّد الله واحمده بلسانك وقلبك، وسبحه في كل حين.",
    dua: "اللهم صلِّ على محمد وعلى آل محمد كما صليت على إبراهيم إنك حميد مجيد.",
    category: "majesty",
  },
  {
    id: 50,
    name: "الْبَاعِثُ",
    meaning: "الذي يبعث الموتى من قبورهم للحساب، ويبعث الأمل والهمة في القلوب.",
    reflection: "تذكر يوم البعث واستعد له بالعمل الصالح والتوبة المستمرة.",
    dua: "يا باعث ابعث في قلبي نور الإيمان وحياة اليقين وثبتني عند الحساب.",
    category: "wisdom",
  },
  {
    id: 51,
    name: "الشَّهِيدُ",
    meaning: "الحاضر الذي لا يعزب عنه شيء، الشاهد على أعمال عباده ونياتهم.",
    reflection: "اعمل الصالحات خالصاً لوجه الله، فالشهيد عليم بما تسر وما تعلن.",
    dua: "يا شهيد اشهد أني مؤمن بك موحد لك متبع لرسولك ﷺ.",
    category: "wisdom",
  },
  {
    id: 52,
    name: "الْحَقُّ",
    meaning: "الثابت الواجب الوجود بذاته، الذي لا شك في وجوده ووعده ووعيده.",
    reflection: "تمسك بالحق ولا ترضَ بالباطل بديلاً، فإن الحق أبلج والباطل لجلج.",
    dua: "اللهم أرنا الحق حقاً وارزقنا اتباعه، وأرنا الباطل باطلاً وارزقنا اجتنابه.",
    category: "majesty",
  },
  {
    id: 53,
    name: "الْوَكِيلُ",
    meaning: "المتوكل بتدبير خلقه، الكافي لمن فوّض أمره إليه واعتمد عليه.",
    reflection: "فوّض جميع أمورك إلى الله وتوكل عليه بصدق، فلن يخيب من كان الله وكيله.",
    dua: "حسبي الله ونعم الوكيل، نعم المولى ونعم النصير.",
    category: "mercy",
  },
  {
    id: 54,
    name: "الْقَوِيُّ",
    meaning: "صاحب القدرة التامة التي لا يعتريها عجز ولا وهن ولا ضعف.",
    reflection: "استمد قوتك من القوي المتين في مواجهة صعاب الحياة وفتنها.",
    dua: "يا قوي قوِّ إيماني ويقيني وثبت قدمي على طاعتك.",
    category: "majesty",
  },
  {
    id: 55,
    name: "الْمَتِينُ",
    meaning: "الشديد القوة الذي لا يُغلب ولا يناله نصب في تدبير خلقه وسلطانه.",
    reflection: "اعتمد على ركن الله الوثيق المتين فلن يضرك من كاد لك.",
    dua: "اللهم يا متين أعذني من الضعف والعجز والكسل وقوِّ عزيمتي.",
    category: "majesty",
  },
  {
    id: 56,
    name: "الْوَلِيُّ",
    meaning: "الناصر المحب لأوليائه، المتولي لأمورهم والمخرج لهم من الظلمات إلى النور.",
    reflection: "كن ولياً لله بالطاعة والتقوى يكن الله وليك وناصرك ومعينك.",
    dua: "أنت وليي في الدنيا والآخرة توفني مسلماً وألحقني بالصالحين.",
    category: "mercy",
  },
  {
    id: 57,
    name: "الْحَمِيدُ",
    meaning: "المستحق للحمد والثناء كله على كل حال، في السراء والضراء.",
    reflection: "احمد الله دائماً، فالحمد لله تملأ الميزان وترضي الرحمن.",
    dua: "اللهم لك الحمد حمداً كثيراً طيباً مباركاً فيه ملء السماوات والأرض.",
    category: "mercy",
  },
  {
    id: 58,
    name: "الْمُحْصِي",
    meaning: "الذي أحاط بكل شيء علماً، وأحصى كل حركة وعمل بمثقال ذرة.",
    reflection: "حاسب نفسك اليوم قبل أن يحاسبك المحصي سبحانه غداً.",
    dua: "يا من أحصى كل شيء عدداً، اغفر لي زلاتي وتجاوز عن خطيئاتي.",
    category: "wisdom",
  },
  {
    id: 59,
    name: "الْمُبْدِئُ",
    meaning: "الذي أنشأ الكائنات واخترعها ابتداءً من غير أصل ولا مثال.",
    reflection: "تذكر بدايتك من نطفة، وتواضع لمن أوجدك من العدم.",
    dua: "سبحان المبدئ المعيد، لك الحمد على نعمة الإيجاد ونعمة الإمداد.",
    category: "wisdom",
  },
  {
    id: 60,
    name: "الْمُعِيدُ",
    meaning: "الذي يعيد الخلق بعد الموت والفناء كما بدأهم أول مرة.",
    reflection: "اليقين بالمعاد والبعث يمنح الصابرين عزاءً بأن كل مظلمة سترد.",
    dua: "يا معيد ردني إليك رداً جميلاً، واختم بالصالحات أعمالي.",
    category: "wisdom",
  },
  {
    id: 61,
    name: "الْمُحْيِي",
    meaning: "الذي يهب الحياة لكل كائن حي، ويحيي القلوب الميتة بالإيمان والقرآن.",
    reflection: "استفتح قلبك بذكر الله وتلاوة آياته ليحييه المحيي بنور البصيرة.",
    dua: "يا محيي العظام وهي رميم، أحيِ قلبي بالإيمان ونوّر دربي بالهدى.",
    category: "provision",
  },
  {
    id: 62,
    name: "الْمُمِيتُ",
    meaning: "المقدّر للموت على خلقه لحكمة بالغة، لا راد لأمره إذا جاء الأجل.",
    reflection: "تذكر هادم اللذات واستعد للموت بالتوبة والعمل الصالح والتسامح.",
    dua: "اللهم أحيني ما كانت الحياة خيراً لي، وتوفني إذا كانت الوفاة خيراً لي.",
    category: "majesty",
  },
  {
    id: 63,
    name: "الْحَيُّ",
    meaning: "الدائم الحياة الكاملة الباقية التي لا أول لها ولا آخر ولا يعتريها فناء.",
    reflection: "علق قلبك بالحي الذي لا يموت، ودع عنك التعلق بالفانين.",
    dua: "يا حي يا قيوم برحمتك أستغيث، أصلح لي شأني كله ولا تكلني إلى نفسي طرفة عين.",
    category: "majesty",
  },
  {
    id: 64,
    name: "الْقَيُّومُ",
    meaning: "القائم بنفسه الغني عن خلقه، المقيم لجميع الكائنات بحفظه وتدبيره.",
    reflection: "استند إلى القيوم فكل ما في الكون قائم بأمره ومحتاج إليه.",
    dua: "الله لا إله إلا هو الحي القيوم، لا تأخذه سنة ولا نوم.",
    category: "majesty",
  },
  {
    id: 65,
    name: "الْوَاجِدُ",
    meaning: "الذي يجد كل ما يريده ولا يعوزه شيء، غني لا يعتريه فقر.",
    reflection: "ثق أن حاجتك عند الواجد موجودة وميسورة إذا سألته بصدق.",
    dua: "يا واجد جد عليّ برحمتك وفضلك، واغنني بحلالك عن حرامك.",
    category: "provision",
  },
  {
    id: 66,
    name: "الْمَاجِدُ",
    meaning: "الواسع الكرم والمجد والعظمة والفضل العميم لجميع خلقه.",
    reflection: "تحدث بنعم الله واشكره عليها، فالمجد لله وحده.",
    dua: "لك المجد والحمد والثناء الحسن يا رب العالمين.",
    category: "majesty",
  },
  {
    id: 67,
    name: "الْوَاحِدُ",
    meaning: "المنفرد في ذاته وصفاته وأفعاله، لا شريك له ولا نظير ولا مثيل.",
    reflection: "وحّد وجهتك وقصدك لله الواحد، فلا ترجو ولا تخف سواه.",
    dua: "قل هو الله أحد، الله الصمد، لم يلد ولم يولد، ولم يكن له كفواً أحد.",
    category: "majesty",
  },
  {
    id: 68,
    name: "الأَحَدُ",
    meaning: "المتوحد في كماله الذي لا يتجزأ ولا ينقسم، الفرد الصمد المستحق للإفراد بالعبادة.",
    reflection: "أخلص دينك وعملك لله الأحد، فالله طيب لا يقبل إلا طيباً خالصاً.",
    dua: "يا أحد يا صمد، إني أسألك الجنة وأعوذ بك من النار.",
    category: "majesty",
  },
  {
    id: 69,
    name: "الصَّمَدُ",
    meaning: "السيد الذي تصمد وتقصد إليه الخلائق كلها في حوائجها ورغائبها.",
    reflection: "اقصد الصمد في كل ملمة وأزمة، فهو كافي المهمات ومفرّج الكربات.",
    dua: "يا صمد يا من إليه المشتكى وعليه المعول، فرّج همي ويسّر أمري.",
    category: "provision",
  },
  {
    id: 70,
    name: "الْقَادِرُ",
    meaning: "الذي يقدر على إيجاد ما يشاء وإعدام ما يشاء بحكمته ومشيئته التامة.",
    reflection: "لا تستبعد فرجاً ولا تيأس من شفاء، فالقادر بيده مفاتيح كل شيء.",
    dua: "اللهم أنت القادر على كل شيء، فقدر لي الخير حيث كان ثم أرضني به.",
    category: "majesty",
  },
  {
    id: 71,
    name: "الْمُقْتَدِرُ",
    meaning: "التام القدرة الذي لا يمتنع عليه شيء ولا يعجزه أمر في الأرض ولا في السماء.",
    reflection: "سل المقتدر من خيري الدنيا والآخرة بيقين، فلا يعجزه شيء.",
    dua: "يا مقتدر بقدرتك التي وسعت كل شيء، أصلح لي دنياي وآخرتي.",
    category: "majesty",
  },
  {
    id: 72,
    name: "الْمُقَدِّمُ",
    meaning: "الذي يقدّم الأشياء ويضعها في مواضعها بمقتضى حكمته وعلمه.",
    reflection: "إذا تأخر عليك أمر فاعلم أن في تأخيره خيراً، والمقدم يختار لك الأفضل.",
    dua: "اللهم أنت المقدم وأنت المؤخر لا إله إلا أنت.",
    category: "wisdom",
  },
  {
    id: 73,
    name: "الْمُؤَخِّرُ",
    meaning: "الذي يؤخر ما يشاء لحكمة، كعقوبة الظالم إلى يوم تشخص فيه الأبصار.",
    reflection: "اصبر ولا تعجل، فالله يمهل ولا يهمل ويؤخر الأمور لأوقاتها المكتوبة.",
    dua: "اللهم اغفر لي ما قدمت وما أخرت وما أسررت وما أعلنت.",
    category: "wisdom",
  },
  {
    id: 74,
    name: "الأَوَّلُ",
    meaning: "الذي ليس قبله شيء، الأزلي الموجود قبل كل كائن ومخلوق.",
    reflection: "اجعل الله أول همك ومقصدك في كل صباح ومساء.",
    dua: "اللهم أنت الأول فليس قبلك شيء، وأنت الآخر فليس بعدك شيء.",
    category: "majesty",
  },
  {
    id: 75,
    name: "الآخِرُ",
    meaning: "الباقي بعد فناء جميع المخلوقات، الأبدي الذي لا نهاية لوجوده.",
    reflection: "اعمل لما بعد الموت لدار البقاء عند الآخر سبحانه وتعالى.",
    dua: "يا آخر يا باقٍ، ارزقني حسن الخاتمة واجعل آخر كلامي من الدنيا لا إله إلا الله.",
    category: "majesty",
  },
  {
    id: 76,
    name: "الظَّاهِرُ",
    meaning: "الذي ظهرت دلائل قدرته وآياته في كل ذرة في هذا الكون الفسيح.",
    reflection: "تأمل في بديع صنع الله حولك ترَ عظمة الظاهر في كل مشهد.",
    dua: "يا ظاهر بآياته يا باطن بذاته، ثبّت اليقين في فؤادي.",
    category: "wisdom",
  },
  {
    id: 77,
    name: "الْبَاطِنُ",
    meaning: "المحتجب عن أبصار خلقه في الدنيا، العليم بخفايا الأسرار ودقائق الأمور.",
    reflection: "أصلح باطنك كما تحرص على تجميل ظاهرك، فالباطن مطلع على السرائر.",
    dua: "اللهم طهّر باطني واستر عيوبي واجعل سريرتي عامرة بتقواك.",
    category: "wisdom",
  },
  {
    id: 78,
    name: "الْوَالِي",
    meaning: "المالك المتصرف في تدبير شؤون مملكته والقيام بمصالح خلقه.",
    reflection: "ثق بتدبير الوالي في ملكه واعلم أن أقداره خير كلها.",
    dua: "اللهم تولّنا برعايتك ولا تسلّط علينا بذنوبنا من لا يخافك ولا يرحمنا.",
    category: "majesty",
  },
  {
    id: 79,
    name: "الْمُتَعَالِ",
    meaning: "المنزّه عن كل صفات النقص والمخلوقين، المتعالي فوق كل عظيم.",
    reflection: "إذا أصابك كبر أو عجب، فتذكر المتعالي العظيم وتواضع لله.",
    dua: "سبحان المتعال في علوه، لا إله إلا هو العزيز الحكيم.",
    category: "majesty",
  },
  {
    id: 80,
    name: "الْبَرُّ",
    meaning: "الكثير الإحسان واللطف والعطف على عباده، الصادق في وعده.",
    reflection: "احرص على بر والديك والإحسان للناس، فالبر يحب أهل البر.",
    dua: "إنا كنا من قبل ندعوه إنه هو البر الرحيم.",
    category: "mercy",
  },
  {
    id: 81,
    name: "التَّوَّابُ",
    meaning: "الذي يقبل توبة التائبين مرة بعد مرة ويفرح برجوع عبده إليه.",
    reflection: "لا تحجبك كثرة الذنوب عن التوبة، فالتواب يبسط يده بالليل والنهار ليتوب المسيء.",
    dua: "رب اغفر لي وتب عليّ إنك أنت التواب الرحيم.",
    category: "mercy",
  },
  {
    id: 82,
    name: "الْمُنْتَقِمُ",
    meaning: "الذي يعاقب الظالمين والمجرمين بعدله بعد الإعذار والإنذار.",
    reflection: "لا تظلم أحداً قط، فدعوة المظلوم ليس بينها وبين المنتقم حجاب.",
    dua: "نعوذ بك اللهم من عذابك وغضبك وانتقامك، ونسألك عفوك ورضاك.",
    category: "majesty",
  },
  {
    id: 83,
    name: "الْعَفُوُّ",
    meaning: "الذي يمحو السيئات من صحائف الأعمال ويمحو أثرها من القلوب تماماً.",
    reflection: "اعفُ واصفح عمن أساء إليك، فالعفو يحب العافين عن الناس.",
    dua: "اللهم إنك عفو تحب العفو فاعفُ عني.",
    category: "mercy",
  },
  {
    id: 84,
    name: "الرَّؤُوفُ",
    meaning: "الشديد الرحمة والرأفة، الذي يخفف عن عباده التكاليف ولا يحملهم ما لا يطيقون.",
    reflection: "كن رفيقاً رؤوفاً بالضعفاء والمساكين والصغار والبهائم.",
    dua: "رَبَّنَا اغْفِرْ لَنَا وَلإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالإِيمَانِ إِنَّكَ رَؤُوفٌ رَّحِيمٌ.",
    category: "mercy",
  },
  {
    id: 85,
    name: "مَالِكُ الْمُلْكِ",
    meaning: "المتصرف في الوجود كله كيف يشاء إيجاداً وإعداماً وإحياءً وإماتة.",
    reflection: "اعلم أن ما في يدك أمانة مستودعة، والملك كله لله وحده.",
    dua: "قُلِ اللَّهُمَّ مَالِكَ الْمُلْكِ تُؤْتِي الْمُلْكَ مَن تَشَاء وَتَنزِعُ الْمُلْكَ مِمَّن تَشَاء.",
    category: "majesty",
  },
  {
    id: 86,
    name: "ذُو الْجَلاَلِ وَالإِكْرَامِ",
    meaning: "المستحق للتعظيم والمهابة، وصاحب الجود والإكرام لأوليائه الصالحين.",
    reflection: "ألظّ بهذا الاسم في دعائك وأكثر منه، فقد رغّب فيه النبي ﷺ.",
    dua: "يا ذا الجلال والإكرام أسألك رضاك والجنة وأعوذ بك من سخطك والنار.",
    category: "majesty",
  },
  {
    id: 87,
    name: "الْمُقْسِطُ",
    meaning: "العادل الذي ينتصف للمظلوم من الظالم، ويقيم الميزان بالحق.",
    reflection: "أقم القسط والعدل في معاملاتك كلها ولو على نفسك أو الأقربين.",
    dua: "اللهم اجعلنا من المقسطين الذين يحبهم الله ويظلهم في ظله يوم لا ظل إلا ظله.",
    category: "wisdom",
  },
  {
    id: 88,
    name: "الْجَامِعُ",
    meaning: "الذي يجمع الخلائق ليوم لا ريب فيه، ويجمع المتفرقات في هذا الكون بحكمته.",
    reflection: "استعد ليوم الجمع بجمع الحسنات والتخلص من المظالم.",
    dua: "رَبَّنَا إِنَّكَ جَامِعُ النَّاسِ لِيَوْمٍ لاَّ رَيْبَ فِيهِ، اجمع بيني وبين الخير كله.",
    category: "wisdom",
  },
  {
    id: 89,
    name: "الْغَنِيُّ",
    meaning: "الذي استغنى عن جميع خلقه، وكل من في الكون فقير محتاج إلى فضله.",
    reflection: "افتقر إلى الغني سبحانه بقلبك ولسانك، فقمة الغنى في الافتقار إلى الله.",
    dua: "يا غني يا حميد، اغنني بفضلك عمن سواك واكفني بحلالك عن حرامك.",
    category: "provision",
  },
  {
    id: 90,
    name: "الْمُغْنِي",
    meaning: "الذي يسد حاجات عباده ويكفيهم ويغني من يشاء من فضله الواسع.",
    reflection: "توكل على المغني فإنه يغنيك قناعة في قلبك وكفاية في رزقك.",
    dua: "اللهم إني أسألك الهدى والتقى والعفاف والغنى.",
    category: "provision",
  },
  {
    id: 91,
    name: "الْمَانِعُ",
    meaning: "الذي يمنع البلاء عن أوليائه، ويمنع العطاء عمن يشاء لحكمة ومصلحة يعلمها.",
    reflection: "اعلم أن منع الله عطاء مبطن، فكم من أمر حُرمت منه كان في باطنه شر صُرف عنك.",
    dua: "اللهم لا مانع لما أعطيت، ولا معطي لما منعت، ولا ينفع ذا الجد منك الجد.",
    category: "wisdom",
  },
  {
    id: 92,
    name: "الضَّارُّ",
    meaning: "المقدّر للضر والابتلاء بحكمته اختباراً لعباده وتكفيراً لسيئاتهم ورفعة لدرجاتهم.",
    reflection: "لا تخف من ضُر المخلوقين فما يصيبك إلا ما كتبه الله لك.",
    dua: "أعوذ بكلمات الله التامات من شر ما خلق، لا يضر مع اسمه شيء.",
    category: "majesty",
  },
  {
    id: 93,
    name: "النَّافِعُ",
    meaning: "الذي يسوق النفع والخير والبركة لكل مخلوق بأمره ومشيئته.",
    reflection: "احرص على نفع الناس، فأحب الناس إلى الله أنفعهم للناس.",
    dua: "اللهم انفعني بما علمتني، وعلمني ما ينفعني، وزدني علماً نافعاً.",
    category: "provision",
  },
  {
    id: 94,
    name: "النُّورُ",
    meaning: "الذي نوّر السماوات والأرض بنوره، ونوّر قلوب المؤمنين بالقرآن والهدى.",
    reflection: "اجعل القرآن نوراً لقلبك ودليلك في ظلمات الفتن والشبهات.",
    dua: "اللهم اجعل في قلبي نوراً، وفي بصري نوراً، وفي سمعي نوراً، واجعل لي نوراً.",
    category: "provision",
  },
  {
    id: 95,
    name: "الْهَادِي",
    meaning: "الذي يهدي القلوب إلى معرفته وطاعته، ويدل العباد على صراطه المستقيم.",
    reflection: "سل الهادي دائماً الثبات على صراطه، فالقلوب بين أصبعين من أصابع الرحمن.",
    dua: "اهدنا الصراط المستقيم، صراط الذين أنعمت عليهم غير المغضوب عليهم ولا الضالين.",
    category: "mercy",
  },
  {
    id: 96,
    name: "الْبَدِيعُ",
    meaning: "المتصف بغاية الجمال والإتقان، الذي خلق الكائنات على غير مثال سابق.",
    reflection: "تأمل في بديع هندسة الزهور والنجوم والجبال ليزداد إجلالك للبديع سبحانه.",
    dua: "بديع السماوات والأرض، يا حي يا قيوم أسألك الفردوس الأعلى من الجنة.",
    category: "wisdom",
  },
  {
    id: 97,
    name: "الْبَاقِي",
    meaning: "الدائم الوجود الذي لا ينتهي وجوده ولا يلحقه فناء، وكل ما سواه هالك.",
    reflection: "اعمل لما يبقى ولا تفنِ عمرك في طلب ما يفنى ويزول.",
    dua: "كل شيء هالك إلا وجهه، اللهم اجعل عملي خالصاً لوجهك الكريم الباقي.",
    category: "majesty",
  },
  {
    id: 98,
    name: "الْوَارِثُ",
    meaning: "الباقي الحي بعد فناء الخلائق أجمعين، والذي يرجع إليه الملك كله.",
    reflection: "تذكر أنك راحل ومترك كل شيء خلفك، فقدم لنفسك زاداً من التقوى.",
    dua: "ربِّ لا تذرني فرداً وأنت خير الوارثين.",
    category: "majesty",
  },
  {
    id: 99,
    name: "الرَّشِيدُ",
    meaning: "المرشد لخلقه إلى مصالحهم، الذي تصدر أفعاله عن رشد وحكمة بالغة لا تخطئ.",
    reflection: "استخر الرشيد في كل أمرك فإنه يهديك إلى أرشد الطرق وأسدّها.",
    dua: "اللهم ألهمنا رُشدنا وقنا شر أنفسنا، وهيئ لنا من أمرنا رشداً.",
    category: "wisdom",
  },
];

type CategoryKey = "all" | "mercy" | "majesty" | "provision" | "wisdom" | "saved";

const CATEGORIES: { key: CategoryKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: "all", label: "الكل", icon: "sparkles" },
  { key: "saved", label: "المفضلة", icon: "bookmark" },
  { key: "mercy", label: "الرحمة والمغفرة", icon: "heart-outline" },
  { key: "majesty", label: "الجلال والقدرة", icon: "shield-checkmark-outline" },
  { key: "provision", label: "الرزق والعطاء", icon: "leaf-outline" },
  { key: "wisdom", label: "الحكمة والعلم", icon: "compass-outline" },
];

const TODAY_FEATURED_INDEX = (() => {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor(
    (now.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24)
  );
  return Math.abs(dayOfYear % ASMA_ALLAH.length);
})();

/* بطاقة الاسم في الشبكة: مكوّن منفصل بـ memo حتى لا تُعاد ٩٩ بطاقة مع كل رسم */
interface AsmaGridItemProps {
  item: AsmaItem;
  index: number;
  isSaved: boolean;
  onOpen: (item: AsmaItem) => void;
  onToggleSave: (id: number) => void;
}

const AsmaGridItem = memo(function AsmaGridItem({ item, index, isSaved, onOpen, onToggleSave }: AsmaGridItemProps) {
  return (
      <FadeInView delay={(index % 8) * 45} style={styles.gridCell}>
      <Pressable accessibilityRole="button"
        style={[styles.modernCard, isSaved && dark.savedCard]}
        onPress={() => onOpen(item)}
        android_ripple={{ color: COLORS.beige }}
      >
        {/* الشريط العلوي للبطاقة: الرقم والمفضلة */}
        <View style={styles.cardTopRow}>
          <View style={styles.cardIndexBadge}>
            <Text style={styles.cardIndexText}>
              {toArabicNumerals(item.id)}
            </Text>
          </View>

          <OpacityPressable accessibilityRole="button"
            onPress={() => onToggleSave(item.id)}
            accessibilityLabel={isSaved ? `إزالة ${item.name} من المحفوظات` : `حفظ ${item.name}`}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons
              name={isSaved ? "bookmark" : "bookmark-outline"}
              size={16}
              color={isSaved ? COLORS.gold : COLORS.textMuted}
            />
          </OpacityPressable>
        </View>

        {/* الاسم في المنتصف بخط النسخ القرآني المتقن */}
        <View style={styles.cardNameContainer}>
          <Text style={styles.cardNameText}>{item.name}</Text>
        </View>

        {/* خط زخرفي متلاشي */}
        <View style={styles.cardDivider} />

        {/* نبذة عن المعنى بخط نظيف */}
        <Text style={styles.cardMeaningText} numberOfLines={2}>
          {item.meaning}
        </Text>

        {/* مؤشر تفاعلي أنيق أسفل الكرت */}
        <View style={styles.cardFooter}>
          <Text style={styles.cardFooterText}>اقرأ التدبر</Text>
          <Ionicons name="chevron-back" size={13} color={COLORS.goldDark} />
        </View>
      </Pressable>
      </FadeInView>
  );
});

export default function AsmaAllahScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>("all");
  const { state: userState, toggleSavedName } = useUser();
  const savedIds = userState.savedNames;
  const [glow] = useState(() => new Animated.Value(0));
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (reduceMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [glow, reduceMotion]);
  const [selectedItem, setSelectedItem] = useState<AsmaItem | null>(null);
  const [modalTab, setModalTab] = useState<"meaning" | "reflection" | "dua">("meaning");

  const featuredName = ASMA_ALLAH[TODAY_FEATURED_INDEX];

  // تصفية الأسماء
  const filteredNames = useMemo(() => {
    let result = ASMA_ALLAH;

    if (selectedCategory === "saved") {
      result = result.filter((item) => savedIds.includes(item.id));
    } else if (selectedCategory !== "all") {
      result = result.filter((item) => item.category === selectedCategory);
    }

    if (searchQuery.trim().length > 0) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (item) =>
          item.name.includes(q) ||
          item.meaning.includes(q) ||
          item.reflection.includes(q) ||
          String(item.id) === q
      );
    }

    return result;
  }, [selectedCategory, searchQuery, savedIds]);

  const toggleSave = (id: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    toggleSavedName(id);
  };

  const handleOpenItem = (item: AsmaItem) => {
    Haptics.selectionAsync().catch(() => {});
    setSelectedItem(item);
    setModalTab("meaning");
  };

  const handleShare = async (item: AsmaItem) => {
    try {
      await Share.share({
        message: `من أسماء الله الحسنى:\n\n { ${item.name} }\n\n المعنى: ${item.meaning}\n\n أثر الإيمان به: ${item.reflection}\n\n دعاء: ${item.dua}\n\n— تطبيق مع النبي ﷺ`,
      });
    } catch {}
  };

  const goNext = () => {
    if (!selectedItem) return;
    const currentIdx = ASMA_ALLAH.findIndex((i) => i.id === selectedItem.id);
    if (currentIdx < ASMA_ALLAH.length - 1) {
      Haptics.selectionAsync().catch(() => {});
      setSelectedItem(ASMA_ALLAH[currentIdx + 1]);
    }
  };

  const goPrev = () => {
    if (!selectedItem) return;
    const currentIdx = ASMA_ALLAH.findIndex((i) => i.id === selectedItem.id);
    if (currentIdx > 0) {
      Haptics.selectionAsync().catch(() => {});
      setSelectedItem(ASMA_ALLAH[currentIdx - 1]);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      {/* ── 1. الرأس العصري ── */}
      <View style={styles.header}>
        <OpacityPressable accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.backButton}
          accessibilityLabel="رجوع"
        >
          <Ionicons name="chevron-forward" size={22} color={COLORS.brand} />
        </OpacityPressable>

        <View style={styles.headerTitleBox}>
          <Text style={styles.headerTitle}>أسماء الله الحسنى</Text>
          <View style={styles.headerSubtitleRow}>
            <View style={styles.goldDot} />
            <Text style={styles.headerSubtitle}>
              {toArabicNumerals(ASMA_ALLAH.length)} اسماً جليلاً
            </Text>
          </View>
        </View>

        <OpacityPressable accessibilityRole="button"
          onPress={() => setSelectedCategory(selectedCategory === "saved" ? "all" : "saved")}
          style={[styles.savedHeaderBtn, selectedCategory === "saved" && styles.savedHeaderBtnActive]}
        >
          <Ionicons
            name={selectedCategory === "saved" ? "bookmark" : "bookmark-outline"}
            size={19}
            color={selectedCategory === "saved" ? COLORS.surface : COLORS.brand}
          />
        </OpacityPressable>
      </View>

      {/* ── 2. محتوى القائمة القابل للتمرير ── */}
      <FlatList
        data={filteredNames}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerComponents}>
            {/* بطاقة اسم اليوم المميزة (Hero Card) */}
            {searchQuery === "" && selectedCategory === "all" && (
              <Pressable accessibilityRole="button"
                style={[styles.featuredCard, dark.card]}
                onPress={() => handleOpenItem(featuredName)}
              >
                <IslamicWatermark opacity={0.08} size={190} />

                <View style={styles.featuredBadgeRow}>
                  <View style={[styles.featuredBadge, dark.badge]}>
                    <Ionicons name="sparkles" size={13} color={COLORS.goldLight} />
                    <Text style={[styles.featuredBadgeText, dark.badgeText]}>اسم اليوم للتأمل</Text>
                  </View>
                  <Text style={[styles.featuredNumber, dark.muted]}>
                    #{toArabicNumerals(featuredName.id)}
                  </Text>
                </View>

                <View style={styles.featuredCenter}>
                  <Animated.View
                    style={[
                      dark.glow,
                      {
                        opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.06, 0.16] }),
                        transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.1] }) }],
                      },
                    ]}
                  />
                  <Text style={[styles.featuredName, dark.name]}>{featuredName.name}</Text>
                  <Text style={[styles.featuredMeaning, dark.meaning]} numberOfLines={3}>
                    {featuredName.meaning}
                  </Text>
                </View>

                <View style={[styles.featuredFooter, dark.footer]}>
                  <View style={[styles.featuredAction, dark.action]}>
                    <Text style={[styles.featuredActionText, dark.actionText]}>تأمل في الاسم</Text>
                    <Ionicons name="arrow-back" size={14} color={COLORS.brandDeep} />
                  </View>
                  <View style={styles.featuredRubElHizb}>
                    <Ionicons name="diamond" size={10} color={COLORS.goldDark} />
                  </View>
                </View>
              </Pressable>
            )}

            {/* شريط البحث الذكي العصري */}
            <View style={styles.searchBar}>
              <Ionicons name="search" size={18} color={COLORS.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="ابحث بالاسم أو المعنى أو الرقم..."
                placeholderTextColor={COLORS.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
                textAlign="right"
              />
              {searchQuery.length > 0 && (
                <OpacityPressable accessibilityRole="button" onPress={() => setSearchQuery("")}>
                  <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
                </OpacityPressable>
              )}
            </View>

            {/* شريط التصنيفات بالكبسولات */}
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={CATEGORIES}
              keyExtractor={(cat) => cat.key}
              contentContainerStyle={styles.categoriesList}
              renderItem={({ item }) => {
                const isActive = selectedCategory === item.key;
                return (
                  <OpacityPressable accessibilityRole="button"
                    style={[styles.categoryChip, isActive && styles.categoryChipActive]}
                    onPress={() => {
                      Haptics.selectionAsync().catch(() => {});
                      setSelectedCategory(item.key);
                    }}
                  >
                    <Ionicons
                      name={item.icon}
                      size={13}
                      color={isActive ? COLORS.surface : COLORS.textMuted}
                    />
                    <Text
                      style={[styles.categoryText, isActive && styles.categoryTextActive]}
                    >
                      {item.label}
                    </Text>
                  </OpacityPressable>
                );
              }}
            />

            {/* عنوان النتائج والعدد */}
            <View style={styles.resultsInfoRow}>
              <Text style={styles.resultsCount}>
                {toArabicNumerals(filteredNames.length)} اسماً
              </Text>
              <Text style={styles.resultsLabel}>
                {selectedCategory === "saved"
                  ? "المحفوظات"
                  : selectedCategory === "all"
                  ? "جميع الأسماء الجليلة"
                  : CATEGORIES.find((c) => c.key === selectedCategory)?.label}
              </Text>
            </View>
          </View>
        }
        renderItem={({ item, index }) => (
          <AsmaGridItem
            item={item}
            index={index}
            isSaved={savedIds.includes(item.id)}
            onOpen={handleOpenItem}
            onToggleSave={toggleSave}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="sparkles-outline" size={42} color={COLORS.goldInk} />
            <Text style={styles.emptyTitle}>لا توجد نتائج مطابقة</Text>
            <Text style={styles.emptySubtitle}>
              جرّب البحث بكلمة أخرى أو تصفح جميع الأسماء
            </Text>
          </View>
        }
      />

      {/* ── 3. الـ Bottom Sheet المعاصر للتأمل والتدبر ── */}
      <Modal
        visible={!!selectedItem}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedItem(null)}
      >
        <Pressable accessibilityRole="button"
          style={styles.modalOverlay}
          onPress={() => setSelectedItem(null)}
        >
          <Pressable accessibilityRole="button" style={styles.modalSheet} onPress={() => {}}>
            {selectedItem && (
              <>
                {/* مقبض السحب */}
                <View style={styles.sheetPill} />

                {/* الشريط العلوي للـ Sheet */}
                <View style={styles.sheetTopRow}>
                  <OpacityPressable accessibilityRole="button"
                    onPress={() => setSelectedItem(null)}
                    style={styles.sheetCloseBtn}
                  >
                    <Ionicons name="close" size={19} color={COLORS.textMid} />
                  </OpacityPressable>

                  <View style={styles.sheetIndexBadge}>
                    <Text style={styles.sheetIndexText}>
                      الاسم #{toArabicNumerals(selectedItem.id)} من {toArabicNumerals(99)}
                    </Text>
                  </View>

                  <View style={styles.sheetActions}>
                    <OpacityPressable accessibilityRole="button"
                      onPress={() => handleShare(selectedItem)}
                      style={styles.sheetActionBtn}
                    >
                      <Ionicons name="share-social-outline" size={18} color={COLORS.textMid} />
                    </OpacityPressable>
                    <OpacityPressable accessibilityRole="button"
                      onPress={() => toggleSave(selectedItem.id)}
                      style={styles.sheetActionBtn}
                    >
                      <Ionicons
                        name={savedIds.includes(selectedItem.id) ? "bookmark" : "bookmark-outline"}
                        size={18}
                        color={savedIds.includes(selectedItem.id) ? COLORS.goldDark : COLORS.textMid}
                      />
                    </OpacityPressable>
                  </View>
                </View>

                {/* اسم الله الجليل في إطار جمالي راقٍ */}
                <View style={styles.sheetHeroBox}>
                  <IslamicWatermark opacity={0.06} size={150} />
                  <Text style={styles.sheetHeroName}>{selectedItem.name}</Text>
                  <View style={styles.goldOrnament}>
                    <View style={styles.ornamentLine} />
                    <Ionicons name="diamond" size={10} color={COLORS.goldDark} />
                    <View style={styles.ornamentLine} />
                  </View>
                </View>

                {/* تبويبات التدبر: المعنى - أثر الإيمان - الدعاء */}
                <View style={styles.sheetTabsRow}>
                  <OpacityPressable accessibilityRole="button"
                    style={[styles.sheetTab, modalTab === "meaning" && styles.sheetTabActive]}
                    onPress={() => setModalTab("meaning")}
                  >
                    <Text
                      style={[
                        styles.sheetTabText,
                        modalTab === "meaning" && styles.sheetTabTextActive,
                      ]}
                    >
                      المعنى الجليل
                    </Text>
                  </OpacityPressable>

                  <OpacityPressable accessibilityRole="button"
                    style={[styles.sheetTab, modalTab === "reflection" && styles.sheetTabActive]}
                    onPress={() => setModalTab("reflection")}
                  >
                    <Text
                      style={[
                        styles.sheetTabText,
                        modalTab === "reflection" && styles.sheetTabTextActive,
                      ]}
                    >
                      أثر الإيمان به
                    </Text>
                  </OpacityPressable>

                  <OpacityPressable accessibilityRole="button"
                    style={[styles.sheetTab, modalTab === "dua" && styles.sheetTabActive]}
                    onPress={() => setModalTab("dua")}
                  >
                    <Text
                      style={[
                        styles.sheetTabText,
                        modalTab === "dua" && styles.sheetTabTextActive,
                      ]}
                    >
                      دعاء بالاسم
                    </Text>
                  </OpacityPressable>
                </View>

                {/* مساحة المحتوى الخاص بالتبويب */}
                <View style={styles.tabContentCard}>
                  {modalTab === "meaning" && (
                    <View style={styles.tabContentInner}>
                      <View style={styles.tabBadge}>
                        <Ionicons name="book-outline" size={14} color={COLORS.goldDark} />
                        <Text style={styles.tabBadgeTitle}>شرح المعنى والدلالة</Text>
                      </View>
                      <Text style={styles.tabBodyText}>{selectedItem.meaning}</Text>
                    </View>
                  )}

                  {modalTab === "reflection" && (
                    <View style={styles.tabContentInner}>
                      <View style={styles.tabBadge}>
                        <Ionicons name="heart-outline" size={14} color={COLORS.goldDark} />
                        <Text style={styles.tabBadgeTitle}>كيف نتعبد الله بهذا الاسم؟</Text>
                      </View>
                      <Text style={styles.tabBodyText}>{selectedItem.reflection}</Text>
                    </View>
                  )}

                  {modalTab === "dua" && (
                    <View style={styles.tabContentInner}>
                      <View style={styles.tabBadge}>
                        <Ionicons name="hand-right-outline" size={14} color={COLORS.goldDark} />
                        <Text style={styles.tabBadgeTitle}>دعاء مأثور ومبارك</Text>
                      </View>
                      <Text style={styles.tabDuaText}>« {selectedItem.dua} »</Text>
                    </View>
                  )}
                </View>

                {/* أزرار التنقل السلس بين الأسماء */}
                <View style={styles.sheetNavRow}>
                  <OpacityPressable accessibilityRole="button"
                    style={[
                      styles.sheetNavBtn,
                      selectedItem.id >= 99 && styles.sheetNavBtnDisabled,
                    ]}
                    onPress={goNext}
                    disabled={selectedItem.id >= 99}
                  >
                    <Ionicons
                      name="chevron-back"
                      size={18}
                      color={selectedItem.id >= 99 ? COLORS.border : COLORS.brand}
                    />
                    <Text
                      style={[
                        styles.sheetNavText,
                        selectedItem.id >= 99 && styles.sheetNavTextDisabled,
                      ]}
                    >
                      الاسم التالي
                    </Text>
                  </OpacityPressable>

                  <View style={styles.sheetNavCenter}>
                    <Text style={styles.sheetNavCounter}>
                      {toArabicNumerals(selectedItem.id)} / {toArabicNumerals(99)}
                    </Text>
                  </View>

                  <OpacityPressable accessibilityRole="button"
                    style={[
                      styles.sheetNavBtn,
                      selectedItem.id <= 1 && styles.sheetNavBtnDisabled,
                    ]}
                    onPress={goPrev}
                    disabled={selectedItem.id <= 1}
                  >
                    <Text
                      style={[
                        styles.sheetNavText,
                        selectedItem.id <= 1 && styles.sheetNavTextDisabled,
                      ]}
                    >
                      الاسم السابق
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={selectedItem.id <= 1 ? COLORS.border : COLORS.brand}
                    />
                  </OpacityPressable>
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  gridCell: { flex: 1 },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  /* ── الرأس ── */
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSoft,
    backgroundColor: COLORS.background,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleBox: {
    alignItems: "center",
  },
  headerTitle: {
    color: COLORS.brandDeep,
    fontSize: 20,
    fontFamily: FONTS.extraBold,
  },
  headerSubtitleRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  goldDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: COLORS.gold,
  },
  headerSubtitle: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
  },
  savedHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  savedHeaderBtnActive: {
    backgroundColor: COLORS.brand,
    borderColor: COLORS.brand,
  },

  /* ── قائمة الأسماء ── */
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 36,
  },
  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 12,
    gap: 12,
  },
  headerComponents: {
    marginBottom: 14,
  },

  /* ── بطاقة اسم اليوم المميزة ── */
  featuredCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 18,
    marginTop: 12,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    position: "relative",
    overflow: "hidden",
    shadowColor: COLORS.brand,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  featuredBadgeRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  featuredBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.textOnDark,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  featuredBadgeText: {
    color: COLORS.goldDeep,
    fontSize: 11.5,
    fontFamily: FONTS.bold,
  },
  featuredNumber: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontFamily: FONTS.bold,
  },
  featuredCenter: {
    alignItems: "center",
    marginVertical: 12,
  },
  featuredName: {
    color: COLORS.brandDeep,
    fontSize: 38,
    fontFamily: FONTS.quranBold,
    letterSpacing: 0.5,
    textAlign: "center",
    marginBottom: 6,
  },
  featuredMeaning: {
    color: COLORS.textMid,
    fontSize: 13,
    fontFamily: FONTS.semiBold,
    textAlign: "center",
    lineHeight: 21,
    paddingHorizontal: 12,
  },
  featuredFooter: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.beige,
    paddingTop: 10,
    marginTop: 4,
  },
  featuredAction: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  featuredActionText: {
    color: COLORS.brand,
    fontSize: 12.5,
    fontFamily: FONTS.bold,
  },
  featuredRubElHizb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.textOnDark,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },

  /* ── شريط البحث ── */
  searchBar: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    paddingHorizontal: 14,
    height: 46,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: COLORS.brandDeep,
    fontSize: 13.5,
    fontFamily: FONTS.regular,
  },

  /* ── كبسولات التصنيفات ── */
  categoriesList: {
    flexDirection: "row-reverse",
    gap: 7,
    paddingBottom: 6,
  },
  categoryChip: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.beige,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  categoryChipActive: {
    backgroundColor: COLORS.brand,
    borderColor: COLORS.brand,
  },
  categoryText: {
    color: COLORS.textMid,
    fontSize: 11.5,
    fontFamily: FONTS.semiBold,
  },
  categoryTextActive: {
    color: COLORS.surface,
    fontFamily: FONTS.bold,
  },

  /* ── معلومات النتائج ── */
  resultsInfoRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  resultsLabel: {
    color: COLORS.brand,
    fontSize: 14,
    fontFamily: FONTS.bold,
  },
  resultsCount: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
  },

  /* ── بطاقات الشبكة (Grid Cards) بتصميم فاخر بلون موحد ── */
  modernCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.mapLand,
    shadowColor: COLORS.brand,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    justifyContent: "space-between",
    minHeight: 160,
  },
  cardTopRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardIndexBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  cardIndexText: {
    color: COLORS.goldDeep,
    fontSize: 11,
    fontFamily: FONTS.bold,
  },
  cardNameContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 10,
  },
  cardNameText: {
    color: COLORS.brandDeep,
    fontSize: 22,
    fontFamily: FONTS.quranBold,
    textAlign: "center",
    letterSpacing: 0.3,
  },
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.beige,
    marginBottom: 8,
  },
  cardMeaningText: {
    color: COLORS.textMid,
    fontSize: 11.5,
    fontFamily: FONTS.regular,
    lineHeight: 18,
    textAlign: "right",
    flex: 1,
  },
  cardFooter: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 3,
    marginTop: 8,
  },
  cardFooterText: {
    color: COLORS.goldDark,
    fontSize: 11,
    fontFamily: FONTS.bold,
  },

  /* ── حالة القائمة الفارغة ── */
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    gap: 8,
  },
  emptyTitle: {
    color: COLORS.brandDeep,
    fontSize: 16,
    fontFamily: FONTS.bold,
  },
  emptySubtitle: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontFamily: FONTS.regular,
    textAlign: "center",
  },

  /* ── الـ Modal / Bottom Sheet ── */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(22, 11, 2, 0.55)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: COLORS.surfaceWarm,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    borderTopWidth: 1,
    borderColor: COLORS.mapLand,
    shadowColor: COLORS.brandDeep,
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.15,
    shadowRadius: 18,
    elevation: 20,
    maxHeight: "88%",
  },
  sheetPill: {
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: "center",
    marginBottom: 14,
  },
  sheetTopRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sheetCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.beige,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetIndexBadge: {
    backgroundColor: COLORS.goldTint,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sheetIndexText: {
    color: COLORS.goldDeep,
    fontSize: 11.5,
    fontFamily: FONTS.bold,
  },
  sheetActions: {
    flexDirection: "row-reverse",
    gap: 6,
  },
  sheetActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.beige,
    alignItems: "center",
    justifyContent: "center",
  },

  /* مساحة الاسم في الـ Modal */
  sheetHeroBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    position: "relative",
    overflow: "hidden",
  },
  sheetHeroName: {
    color: COLORS.brandDeep,
    fontSize: 44,
    fontFamily: FONTS.quranBold,
    textAlign: "center",
    letterSpacing: 1,
  },
  goldOrnament: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  },
  ornamentLine: {
    width: 40,
    height: 1,
    backgroundColor: COLORS.border,
  },

  /* تبويبات الـ Modal */
  sheetTabsRow: {
    flexDirection: "row-reverse",
    backgroundColor: COLORS.beige,
    borderRadius: 16,
    padding: 3,
    marginBottom: 14,
    gap: 4,
  },
  sheetTab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetTabActive: {
    backgroundColor: COLORS.brand,
  },
  sheetTabText: {
    color: COLORS.textMid,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
  },
  sheetTabTextActive: {
    color: COLORS.surface,
    fontFamily: FONTS.bold,
  },

  /* محتوى التبويب */
  tabContentCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.mapLand,
    marginBottom: 16,
    minHeight: 120,
  },
  tabContentInner: {
    gap: 10,
  },
  tabBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 6,
  },
  tabBadgeTitle: {
    color: COLORS.goldDeep,
    fontSize: 12,
    fontFamily: FONTS.bold,
  },
  tabBodyText: {
    color: COLORS.brand,
    fontSize: 14.5,
    fontFamily: FONTS.semiBold,
    lineHeight: 25,
    textAlign: "right",
  },
  tabDuaText: {
    color: COLORS.brandDeep,
    fontSize: 15.5,
    fontFamily: FONTS.quranBold,
    lineHeight: 28,
    textAlign: "right",
  },

  /* أزرار التنقل السفلية */
  sheetNavRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sheetNavBtn: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.beige,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  sheetNavBtnDisabled: {
    backgroundColor: COLORS.background,
    borderColor: COLORS.borderSoft,
  },
  sheetNavText: {
    color: COLORS.brand,
    fontSize: 13,
    fontFamily: FONTS.bold,
  },
  sheetNavTextDisabled: {
    color: COLORS.textOnDarkMuted,
  },
  sheetNavCenter: {
    alignItems: "center",
  },
  sheetNavCounter: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontFamily: FONTS.semiBold,
  },
});

/* بطاقة «اسم اليوم» الداكنة */
const dark = StyleSheet.create({
  card: { backgroundColor: COLORS.brand, borderColor: COLORS.brandSoft },
  badge: { backgroundColor: "rgba(215,173,65,0.14)", borderColor: "rgba(215,173,65,0.35)" },
  badgeText: { color: COLORS.goldLight },
  muted: { color: COLORS.textOnDarkMuted },
  glow: { position: "absolute", width: 150, height: 150, borderRadius: 75, backgroundColor: COLORS.gold, alignSelf: "center", top: -36 },
  footer: { borderTopColor: "rgba(215,173,65,0.2)" },
  name: { color: COLORS.goldGlow, fontSize: 54 },
  meaning: { color: COLORS.border },
  action: { backgroundColor: COLORS.goldLight, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 7 },
  actionText: { color: COLORS.brandDeep },
  savedCard: { borderColor: COLORS.textOnDarkMuted, backgroundColor: COLORS.surfaceWarm },
});
