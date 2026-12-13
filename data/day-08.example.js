const G = (form, clue, miss, why, fix) => ({form, clue, miss, why, fix});
const V = (w, m, km, wrong, note, fix) => ({w, m, km, wrong, note, fix});

const P1 = `<h3>The Informal Economy</h3>
<p>In many developing countries, the majority of people work in what economists call the informal economy. Street vendors, motorbike taxi drivers, small farmers, construction labourers and family shop owners often operate without business registration, written contracts or social insurance. According to the International Labour Organization, about 60 percent of the world’s workers are employed informally, and in many Asian and African countries the figure is considerably higher.</p>
<p>The informal economy is not simply a sign of failure. For millions of people, it provides a livelihood when formal jobs are scarce, and it supplies cheap goods and services that poorer consumers rely on. Informal businesses are also flexible: they can start with very little capital and adapt quickly to changes in demand.</p>
<p>Yet informality carries real costs. Informal workers usually lack protection against illness, injury and old age, and they have little recourse if they are cheated by employers or customers. Because informal firms find it hard to obtain bank loans, they tend to stay small and unproductive. Governments, meanwhile, collect little tax from this part of the economy, which limits the resources available for public services.</p>
<p>Efforts to formalise the economy have often focused on enforcement – inspecting businesses and fining those that are not registered. Experience suggests, however, that this approach rarely succeeds on its own. Many business owners remain informal not because they wish to break the law, but because registration is costly, complicated and offers few visible benefits. Reforms that simplify procedures, reduce fees and link registration to tangible advantages, such as access to credit or social security, have generally proved more effective.</p>
<p>In Cambodia, the government has introduced online business registration and has gradually extended the National Social Security Fund to cover more categories of workers. The challenge is to make formal status attractive enough that businesses choose it voluntarily.</p>`;

const P2 = `<h3>Dengue Fever</h3>
<p>Dengue fever is a viral infection spread mainly by the <i>Aedes aegypti</i> mosquito. Unlike the mosquitoes that carry malaria, which usually bite at night, <i>Aedes</i> mosquitoes bite mostly during the daytime, especially in the early morning and late afternoon. They breed in clean, still water, such as water stored in jars, old tyres, flower pots and discarded containers.</p>
<p>The disease has spread dramatically in recent decades. The World Health Organization estimates that around half of the world’s population is now at risk, and the number of reported cases has increased many times over since the year 2000. Cambodia experiences regular outbreaks, particularly during the rainy season, and children are among those most affected.</p>
<p>Most people infected with dengue have mild symptoms or none at all. Others develop high fever, severe headache, pain behind the eyes, and muscle and joint pain. A small proportion of patients develop severe dengue, which can cause bleeding and organ damage and can be fatal without proper hospital care. There is no specific medicine to cure dengue, so treatment focuses on managing symptoms, particularly by keeping patients well hydrated.</p>
<p>Because there is no cure, prevention is essential. The most effective measures involve removing places where mosquitoes breed: covering water containers, emptying anything that collects rainwater and disposing of rubbish properly. In Cambodia, health workers have distributed larvicide to treat stored water and have used small fish, such as guppies, which eat mosquito larvae in water jars. Individuals can also protect themselves by using repellent and wearing long sleeves during the day.</p>`;

const SUMM = [
 "Careful planning of where to build can reduce damage.",
 "Disasters are affecting more people than before.",
 "Natural disasters can now be completely prevented.",
 "Rebuilding offers a chance to make communities stronger.",
 "Warnings must be clear, reach people and be trusted.",
 "Traditionally, governments focused on responding after disasters.",
 "Trained local volunteers can save lives before outside help arrives.",
 "Investing in prevention saves money.",
 "Only international organisations should respond to disasters.",
 "Timely warnings allow people to protect lives and property."
];
const P3 = `<h3>Managing Disaster Risk</h3>
<p class="np"><span class="pn">89.</span> Natural disasters such as floods, droughts and storms affect millions of people each year, and their impact is growing as populations expand into risky areas and the climate changes.</p>
<p class="np"><span class="pn">90.</span> For decades, governments focused mainly on responding after a disaster had struck: rescuing survivors, distributing food and rebuilding damaged infrastructure.</p>
<p class="np"><span class="pn">91.</span> Today, experts emphasise reducing risk before disasters occur. Every dollar invested in prevention, studies suggest, can save several dollars in losses and relief costs.</p>
<p class="np"><span class="pn">92.</span> Early warning systems are a key part of this approach. When communities receive accurate warnings in time, they can move people and livestock to safety and protect their property.</p>
<p class="np"><span class="pn">93.</span> However, warnings are useless if they do not reach the people who need them or are not understood. Messages must be clear, sent through channels that people actually use, and trusted by local communities.</p>
<p class="np"><span class="pn">94.</span> Land-use planning also plays an important role. Preventing construction in areas that flood regularly and protecting natural barriers such as wetlands and mangroves can greatly reduce damage.</p>
<p class="np"><span class="pn">95.</span> Local communities are often the first to respond when disaster strikes. Training village volunteers in first aid, evacuation and search and rescue can save lives before outside help arrives.</p>
<p class="np"><span class="pn">96.</span> Finally, recovery offers an opportunity to “build back better”. Rather than simply replacing what was lost, rebuilding can make homes, schools and roads stronger and more resilient to future disasters.</p>`;

const CLOZE = `<p>Until recently, much of Cambodia’s electricity was imported from neighbouring countries or <b>(63)</b> ______ by burning diesel and coal. Today, the country is <b>(64)</b> ______ more on its own renewable resources. Hydropower dams on rivers in the southwest and northeast now provide a large <b>(65)</b> ______ of the national supply, and solar power is growing rapidly. In recent years, several large solar farms have opened, including one in Kampong Speu province, and <b>(66)</b> ______ projects are planned. Solar energy is particularly well <b>(67)</b> ______ to Cambodia, which enjoys strong sunshine for most of the year. Renewable energy can reduce the country’s <b>(68)</b> ______ on imported fuel and help to lower electricity prices. However, solar power is only available when the sun is shining, so investment in batteries and a stronger national grid will be needed to <b>(69)</b> ______ a reliable supply. If these challenges can be <b>(70)</b> ______, renewable energy could power Cambodia’s growth for decades to come.</p>`;

const GLOSS_CLOZE = [["renewable","that will not run out (sun, wind, water)","កកើតឡើងវិញ"],["hydropower","electricity from moving water","វារីអគ្គិសនី"],["solar farm","a large area of solar panels","កសិដ្ឋានថាមពលព្រះអាទិត្យ"],["national grid","the network that carries electricity across a country","បណ្តាញអគ្គិសនីជាតិ"],["reliable","able to be trusted; steady","អាចទុកចិត្តបាន"]];
const GLOSS1 = [["informal economy","work that is not registered or regulated","សេដ្ឋកិច្ចក្រៅប្រព័ន្ធ"],["registration","official recording","ការចុះបញ្ជី"],["social insurance","state insurance for illness, injury and old age","ធានារ៉ាប់រងសង្គម"],["livelihood","a way of earning a living","មុខរបរចិញ្ចឹមជីវិត"],["scarce","not enough; hard to find","ខ្វះខាត"],["capital","money used to start a business","ដើមទុន"],["recourse","a way to get help or justice","មធ្យោបាយតវ៉ា / ការដោះស្រាយ"],["unproductive","producing little","ផលិតភាពទាប"],["formalise","make official","ធ្វើឱ្យចូលប្រព័ន្ធផ្លូវការ"],["tangible","real; able to be seen or felt","ជាក់ស្តែង"],["voluntarily","by choice, not because forced","ដោយស្ម័គ្រចិត្ត"]];
const GLOSS2 = [["viral infection","an illness caused by a virus","ការឆ្លងមេរោគវីរុស"],["breed","produce young","បន្តពូជ"],["discarded","thrown away","ដែលគេបោះចោល"],["outbreaks","sudden increases in a disease","ការផ្ទុះឡើងនៃជំងឺ"],["symptoms","signs of illness","រោគសញ្ញា"],["fatal","causing death","ដែលបណ្តាលឱ្យស្លាប់"],["hydrated","having enough water in the body","មានជាតិទឹកគ្រប់គ្រាន់"],["larvicide","a chemical that kills young insects","ថ្នាំសម្លាប់ដង្កូវទឹក (អាបេត)"],["larvae","young insects before they become adults","ដង្កូវទឹក"],["repellent","a cream or spray that keeps insects away","ថ្នាំការពារមូស"]];
const GLOSS3 = [["relief","help given to people in need","ការសង្គ្រោះ / ជំនួយ"],["early warning systems","systems that warn people before a disaster","ប្រព័ន្ធព្រមានជាមុន"],["livestock","farm animals","បសុសត្វ"],["land-use planning","deciding how land can be used","ផែនការប្រើប្រាស់ដីធ្លី"],["wetlands","land covered with shallow water","តំបន់ដីសើម"],["evacuation","moving people away from danger","ការជម្លៀស"],["resilient","able to recover quickly","ធន់ / មានភាពធន់"]];
const GLOSS4 = [["harvest season","the time when crops are collected","រដូវប្រមូលផល"],["review","an examination of something","ការពិនិត្យឡើងវិញ"],["diabetes","a disease with too much sugar in the blood","ជំងឺទឹកនោមផ្អែម"],["consumption","the amount used or eaten","ការប្រើប្រាស់ / បរិភោគ"]];

const HW = {
 1:[["stone faces","faces carved in stone","មុខចម្លាក់ថ្ម"]],
 2:[["estimated","calculated roughly","ប៉ាន់ស្មាន"],["informal sector","unregistered work","វិស័យក្រៅប្រព័ន្ធ"]],
 3:[["transmitted","passed from one to another","ចម្លង"]],
 4:[["renewable energy","energy from sun, wind, water","ថាមពលកកើតឡើងវិញ"]],
 5:[["compensation","money paid for a loss","សំណង"]],
 6:[["restored","brought back","ស្តារឡើងវិញ"]],
 7:[["postpone","delay to a later time","ពន្យារពេល"]],
 8:[["affordable","not too expensive","មានតម្លៃសមរម្យ"]],
 11:[["participants","people who take part","អ្នកចូលរួម"],["certificate","an official document showing success","វិញ្ញាបនបត្រ"]],
 12:[["irrigation scheme","a plan to bring water to fields","គម្រោងធារាសាស្ត្រ"]],
 14:[["colonial","from the time of foreign rule","សម័យអាណានិគម"]],
 18:[["collapse","fall down","បាក់ / ដួលរលំ"]],
 25:[["receded","went back down","ស្រកចុះ"],["extent","size; how much","វិសាលភាព"]],
 34:[["references","letters from people who know your work","លិខិតណែនាំ"]],
 35:[["conclusions","final decisions or findings","សេចក្តីសន្និដ្ឋាន"],["controversial","causing disagreement","ចម្រូងចម្រាស"]],
 38:[["apologised","said sorry","សុំទោស"]]
};

const PARTS = [
 {title:"Part I. Grammar", pts:"40 points", blocks:[
  {instr:"For questions 1 to 25, choose A, B, C or D that best fills the gap in each sentence.", start:1, qs:[
   ["The Bayon, ______ famous for its many smiling stone faces, stands at the centre of Angkor Thom.",["is","it is","which is","that is"],2,G("Subject, <b>which is</b> + adjective, main verb","Commas; main verb “stands” comes later.","A relative pronoun + be.","<i>is</i> and <i>it is</i> add a second main clause; <i>that</i> cannot follow a comma.")],
   ["______ an estimated 80 percent of workers are employed in the informal sector, social protection is difficult to provide.",["Because of","Since","Due to","Despite"],1,G("<b>Since</b> (= because) + clause, main clause","A full clause follows: “… workers are employed …”.","A conjunction of reason.","<i>Because of</i> and <i>Due to</i> need a noun; <i>Despite</i> is the wrong logic.")],
   ["Dengue fever, ______ by mosquitoes, is common during the rainy season.",["transmits","is transmitted","transmitted","transmitting"],2,G("Subject, <b>V3</b> + by …, main verb","Main verb: “is common”; the disease is transmitted (passive).","A past participle.","<i>is transmitted</i> adds a second main verb; A and D are active.")],
   ["Never ______ so much investment in renewable energy as in the last five years.",["there has been","has there been","there was","was it"],1,G("<b>Never</b> + has + <b>there</b> + been","“Never” starts the sentence; “in the last five years” → present perfect.","has + there + been.","A and C use normal order; D uses “it”.")],
   ["The farmer, ______ land was flooded, received compensation from the government.",["who","whom","which","whose"],3,G("person, <b>whose</b> + noun + verb","“___ land” – the land belongs to the farmer.","A possessive relative pronoun.","who / whom / which cannot show possession.")],
   ["Not until the late 1990s ______ peace fully restored in Cambodia.",["was","had","did","it was"],0,G("<b>Not until</b> + time, + <b>be</b> + subject + V3 (inversion, passive)","“___ peace fully restored” – passive needs “be”.","was (inverted).","<i>had</i> would need “been”; <i>did</i> cannot go with “restored” (passive); D is normal order.")],
   ["The committee decided to postpone the vote, ______ disappointed many members.",["that","what","which","it"],2,G("…, <b>which</b> + verb (the whole idea)","Comma + gap + “disappointed”.","A relative pronoun.","<i>that</i> cannot follow a comma; <i>it</i> makes a comma splice.")],
   ["Solar energy is clean, renewable and increasingly ______.",["afford","affordably","affordability","affordable"],3,G("Parallel adjectives: <b>adj, adj and (adv +) adj</b>","“clean, renewable and increasingly ___” – a list of adjectives.","An adjective.","afford = verb; affordably = adverb; affordability = noun.")],
   ["______ the meeting ended, the minister left for the airport.",["As soon as","During","Despite","By"],0,G("<b>As soon as</b> + clause, main clause","A full clause follows: “the meeting ended”.","A time conjunction.","During / Despite / By are prepositions and need a noun.")],
   ["The higher the temperature, ______ mosquitoes breed.",["faster","the faster","the fastest","more fast"],1,G("<b>The</b> + comparative …, <b>the</b> + comparative …","“The higher the temperature”.","the + comparative.","A lacks “the”; C is superlative; D is the wrong form.")],
   ["Each of the participants ______ a certificate at the end of the course.",["receive","have received","receives","receiving"],2,G("<b>Each of</b> + plural + <b>singular verb</b>","“Each of the participants”.","A singular verb.","receive / have received are plural; receiving is not a full verb.")],
   ["It was the farmers themselves ______ proposed the new irrigation scheme.",["which","whom","what","who"],3,G("<b>It was</b> + people + <b>who</b> + verb (cleft)","People; the gap is the subject of “proposed”.","A subject relative pronoun for people.","which = things; whom = object; what cannot follow a noun.")],
   ["Rarely ______ a project been completed so quickly.",["has","did","is","was"],0,G("<b>Rarely</b> + has + subject + <b>been</b> + V3","“been” after the subject needs “has”.","The present perfect auxiliary.","did / is / was cannot be followed by “been”.")],
   ["The museum, ______ in a former colonial building, attracts thousands of visitors.",["houses","housed","it is housed","housing"],1,G("Subject, <b>V3</b> (reduced relative), main verb","Main verb: “attracts”; the museum is housed (passive) in a building.","A past participle.","A and C add a second main verb; <i>housing</i> is active.")],
   ["Economists are divided on ______ the policy will succeed.",["that","what","whether","if or not"],2,G("preposition + <b>whether</b> + clause","“divided on ___” – after a preposition; a yes/no idea.","whether.","After a preposition use whether, not that or if; “if or not” is never correct.")],
   ["So heavy ______ the rain that the bridge was washed away.",["was","were","did","it was"],0,G("<b>So</b> + adjective + <b>be</b> + subject + that …","“the rain” (singular) + past result.","A singular past form of be.","With an adjective (heavy), use be, not did.")],
   ["Learning to drive requires patience, practice and ______.",["confident","confidence","confidently","to be confident"],1,G("Parallel nouns: <b>noun, noun and noun</b>","“patience, practice and ___” – both are nouns.","A noun.","confident = adjective; confidently = adverb; D is a verb phrase.")],
   ["Unless the dam ______ properly, it could collapse.",["will be maintained","maintains","would be maintained","is maintained"],3,G("<b>Unless</b> + present (passive), …","The dam does not maintain anything – it is maintained (passive).","A present passive.","No will after unless; B is active.")],
   ["______ is clear is that more investment is needed.",["That","It","What","Which"],2,G("<b>What</b> + verb + <b>is</b> … (noun clause subject)","Two verbs: “___ is clear” + “is that …”.","What.","<i>It is clear is…</i> has two verbs for one subject.")],
   ["The road, ______ by heavy trucks every day, needs constant repair.",["using","used","is used","uses"],1,G("Subject, <b>V3</b> + by …, main verb","Main verb: “needs”; the road is used (passive).","A past participle.","C and D add a second main verb; <i>using</i> is active.")],
   ["The number of households with electricity ______ dramatically since 2010.",["has risen","have risen","rise","are rising"],0,G("<b>The number of</b> + plural + <b>singular verb</b>; since → present perfect","“The number” (singular), “since 2010”.","A singular present perfect.","B, C and D are plural forms.")],
   ["Neither the teachers nor the principal ______ aware of the change.",["were","are","have been","was"],3,G("<b>Neither</b> A <b>nor</b> B + verb agrees with B","Nearer subject: “the principal” (singular).","A singular verb.","were / are / have been are plural.")],
   ["Many villagers, ______ had never left their province, travelled to the capital for the ceremony.",["most of them","most of who","most of whom","whom most"],2,G("people, <b>most of whom</b> + verb","After “of” for people.","whom.","<i>most of them</i> makes a comma splice; <i>who</i> cannot follow “of”.")],
   ["The new bridge is three times ______ the old one.",["as long as","longer as","as longer than","more long"],0,G("<b>three times as</b> + adjective + <b>as</b>","“three times ___ the old one”.","as … as.","B and C mix the patterns; D is the wrong form.")],
   ["Only after the floods had receded ______ the extent of the damage.",["officials could assess","could officials assess","assess officials could","officials assessing"],1,G("<b>Only after</b> + clause, + modal + subject + verb","“Only after …” starts the sentence.","could + subject + assess.","A has normal order; C and D are wrong forms.")]
  ]},
  {instr:"For questions 26 to 40, choose A, B, C or D that best completes each sentence.", start:26, qs:[
   ["If the warning system had worked, many lives ______.",["would save","will be saved","would have been saved","had saved"],2,G("3rd conditional passive: <b>would have been + V3</b>","“had worked” (past) – lives are saved (passive).","A past unreal passive result.","A and D are active; B is real future.")],
   ["I’d rather you ______ the report before the meeting.",["sent","send","will send","sending"],0,G("<b>I’d rather</b> + another person + <b>past simple</b>","“I’d rather you ___”.","Past simple.","Different subject after would rather → past form.")],
   ["The new rules are expected ______ next year.",["introducing","to introduce","introduced","to be introduced"],3,G("is expected + <b>to be + V3</b> (passive infinitive)","Rules don’t introduce anything – they are introduced.","A passive infinitive.","<i>to introduce</i> is active.")],
   ["She is used to ______ under pressure.",["work","working","worked","works"],1,G("<b>be used to + V-ing</b>","“is used to ___”.","A gerund.","Not used to + base verb (past habit).")],
   ["Hardly ______ the house when it started to rain.",["we had left","we left","had we left","did we leave"],2,G("<b>Hardly</b> + had + subject + V3 … when","“Hardly … when”.","had + we + left.","Past perfect with inversion.")],
   ["The minister ______ have received my letter; I sent it to the wrong address.",["must","can’t","should","needn’t"],1,G("<b>can’t have + V3</b> (impossible in the past)","“I sent it to the wrong address” – it is impossible he received it.","A modal of impossibility.","<i>must have</i> = certain it happened (opposite meaning).")],
   ["You need not ______ the whole book; just read chapter three.",["to read","reading","reads","read"],3,G("<b>need not + base verb</b>","“need not ___” (modal form).","A base verb.","As a modal, need not is followed by the base form.")],
   ["Were it not for the dam, the village ______ every year.",["would flood","would have flooded","floods","will flood"],0,G("<b>Were it not for</b> + noun, … would + V (present unreal)","“Were it not for” = If it were not for (now).","would + base verb.","would have flooded needs “Had it not been for”.")],
   ["It is recommended that each applicant ______ two references.",["provides","provide","provided","will provide"],1,G("It is recommended <b>that</b> + subject + <b>base verb</b>","“It is recommended that …”.","The subjunctive.","Base form even with a singular subject.")],
   ["The report, the conclusions ______ were controversial, was published last week.",["which","whose of","of which","of whom"],2,G("noun, <b>the + noun + of which</b> + verb","“the conclusions ___” = the conclusions of the report.","of which.","of whom = people; “whose of” is wrong. (= whose conclusions)")],
   ["The more you practise, ______.",["your English becomes better","the better your English becomes","better becomes your English","the best your English becomes"],1,G("<b>The</b> + comparative …, <b>the</b> + comparative + subject + verb","“The more you practise,”.","the better + subject + verb.","A and C lack “the”; D is superlative.")],
   ["Not only did the storm destroy houses, but it ______ cut off electricity.",["too","as well","either","also"],3,G("<b>Not only</b> … <b>but</b> + subject + <b>also</b> + verb","“but it ___ cut off”.","also (before the verb).","too / as well go at the end; either is for negatives.")],
   ["She apologised for ______ late.",["be","being","to be","been"],1,G("preposition (<b>for</b>) + <b>V-ing</b>","“apologised for ___”.","A gerund.","After any preposition, use -ing.")],
   ["By the time we arrived, the meeting ______.",["already started","has already started","was already start","had already started"],3,G("<b>By the time</b> + past simple, <b>past perfect</b>","The meeting started before we arrived.","Past perfect.","A doesn’t show order; B is present; C is a wrong form.")],
   ["Little did they know that the decision ______ their lives forever.",["will change","would change","changes","has changed"],1,G("Past context + <b>would</b> (future in the past)","“did they know” is past, so the future from that time = would.","would + verb.","will / changes / has changed don’t fit a past context.")]
  ]}
 ]},
 {title:"Part II. Vocabulary", pts:"30 points", blocks:[
  {instr:"For questions 41 to 52, choose A, B, C or D that has the closest meaning to the underlined word.", start:41, qs:[
   ["The ministry has <u>pledged</u> to improve rural roads.",["refused","promised","forgotten","planned"],1,V("pledge (v.)","make a formal promise","សន្យា / ប្តេជ្ញា","refused = បដិសេធ; forgotten = ភ្លេច; planned = គ្រោង (weaker)")],
   ["The minister’s remarks <u>sparked</u> a public debate.",["started","ended","avoided","won"],0,V("spark (v.)","cause something to start suddenly","បង្កឱ្យមាន","ended = បញ្ចប់ (the opposite); avoided = ជៀស; won = ឈ្នះ")],
   ["The new rules are designed to <u>safeguard</u> consumers.",["inform","charge","protect","attract"],2,V("safeguard (v.)","protect from harm","ការពារ","inform = ជូនដំណឹង; charge = គិតថ្លៃ; attract = ទាក់ទាញ")],
   ["Officials must avoid any action that could <u>jeopardise</u> public trust.",["increase","measure","explain","put at risk"],3,V("jeopardise (v.)","put in danger","ធ្វើឱ្យប៉ះពាល់ / ធ្វើឱ្យមានហានិភ័យ","increase = បង្កើន; measure = វាស់; explain = ពន្យល់")],
   ["The problem is particularly <u>acute</u> in rural areas.",["minor","severe","new","rare"],1,V("acute (adj.)","very serious","ធ្ងន់ធ្ងរ / ស្រួចស្រាវ","minor = តូចតាច (the opposite); new = ថ្មី; rare = កម្រ")],
   ["The government will <u>subsidise</u> fertiliser for poor farmers.",["pay part of the cost of","ban","sell","import"],0,V("subsidise (v.)","pay part of the cost to make something cheaper","ឧបត្ថម្ភធន","ban = ហាមឃាត់; sell = លក់; import = នាំចូល")],
   ["The minister gave a <u>succinct</u> summary of the situation.",["long","confusing","brief and clear","emotional"],2,V("succinct (adj.)","short and clearly expressed","ខ្លី និងច្បាស់","long = វែង (the opposite); confusing = ច្របូកច្របល់; emotional = មានអារម្មណ៍")],
   ["The scheme was a <u>resounding</u> success.",["small","doubtful","temporary","very great"],3,V("resounding (adj.)","very great and clear","យ៉ាងធំធេង / គួរឱ្យកត់សម្គាល់","small = តូច; doubtful = គួរឱ្យសង្ស័យ; temporary = បណ្តោះអាសន្ន")],
   ["The two reports appear to <u>contradict</u> each other.",["support","say the opposite of","copy","mention"],1,V("contradict (v.)","say the opposite of","ផ្ទុយគ្នា","support = គាំទ្រ (the opposite); copy = ចម្លង; mention = និយាយដល់")],
   ["The minister <u>reiterated</u> his commitment to reform.",["withdrew","hid","doubted","repeated"],3,V("reiterate (v.)","say again","និយាយម្តងទៀត / បញ្ជាក់ឡើងវិញ","withdrew = ដកវិញ; hid = លាក់; doubted = សង្ស័យ")],
   ["Floods are <u>recurrent</u> in this area.",["rare","repeated","new","small"],1,V("recurrent (adj.)","happening again and again","កើតឡើងដដែលៗ","rare = កម្រ (the opposite); new = ថ្មី; small = តូច")],
   ["The new technology could <u>revolutionise</u> farming.",["completely change","slowly damage","slightly improve","stop"],0,V("revolutionise (v.)","change completely","ផ្លាស់ប្តូរទាំងស្រុង / បដិវត្តន៍","slightly improve is too weak; damage and stop are the wrong meaning")]
  ]},
  {instr:"For questions 53 to 62, choose A, B, C or D that best fills the gap in each sentence.", start:53, qs:[
   ["The ministry ______ a warning about fake news.",["did","made up","issued","took"],2,V("issue a warning (phrase)","give an official warning","ចេញការព្រមាន","did and took do not go with “a warning”; make up = បង្កើតរឿង")],
   ["All officials must ______ by the law.",["obey","abide","follow","comply"],1,V("abide by (phr. v.)","obey; accept","គោរពតាម","obey and follow take no “by”; comply takes “with”")],
   ["The project is running ______ of schedule.",["ahead","before","front","early"],0,V("ahead of schedule (phrase)","earlier than planned","មុនកាលកំណត់","also: behind schedule = later than planned")],
   ["The flood ______ havoc in several provinces.",["made","did","took","wreaked"],3,V("wreak havoc (phrase)","cause great damage","បង្កការខូចខាតយ៉ាងធ្ងន់ធ្ងរ","made, did and took do not go with “havoc” (also correct: caused havoc)")],
   ["The government has ______ an end to illegal fishing.",["put","made","given","set"],0,V("put an end to (phrase)","stop completely","បញ្ចប់","made, given and set do not go with “an end to”")],
   ["The new policy will ______ effect from January.",["make","take","give","come"],1,V("take effect (phrase)","start to apply","ចូលជាធរមាន","come into effect ✓ – but not “come effect”; make / give effect are wrong here")],
   ["Please ______ me know if you need any help.",["make","allow","let","get"],2,V("let somebody know (phrase)","tell / inform","ប្រាប់","make me know ✗; allow me to know ✗ (needs to); get me know ✗")],
   ["The two parties have finally ______ to an agreement.",["reached","made","arrived","come"],3,V("come to an agreement (phrase)","agree","ឈានដល់ការព្រមព្រៀង","reach an agreement ✓ (no “to”); made and arrived do not fit “to an agreement”")],
   ["Teachers play a ______ role in society.",["key","lock","door","open"],0,V("a key role (phrase)","a very important role","តួនាទីសំខាន់","key = important as an adjective; the others are not used this way")],
   ["The government is ______ its efforts to fight dengue.",["stepping down","stepping up","stepping in","stepping out"],1,V("step up (phr. v.)","increase","ពង្រឹង / បង្កើន","step down = លាលែង; step in = ចូលអន្តរាគមន៍; step out = ចេញ")]
  ]},
  {instr:"For questions 63 to 70, read the passage and choose the most suitable word for each space.", start:63, passage:CLOZE, gloss:GLOSS_CLOZE, qs:[
   ["(63)",["generated","generous","general","genuine"],0,V("generate (v.) → generated","produce (electricity)","ផលិត (អគ្គិសនី)","generous = ចិត្តទូលាយ; general = ទូទៅ; genuine = ពិតប្រាកដ – look-alike words")],
   ["(64)",["relied","relying","reliable","reliance"],1,V("rely on (v.) → is relying","depend on","ពឹងផ្អែកលើ","after “is” + “more on” we need -ing (present continuous): reliable = adjective; reliance = noun")],
   ["(65)",["share","sharing","shared","shareholder"],0,V("share (n.)","a part of a total","ចំណែក","after “a large” we need a noun: sharing / shared = verb forms; shareholder = ម្ចាស់ភាគហ៊ុន")],
   ["(66)",["much","lots","more","many of"],2,V("more (det.)","additional","បន្ថែមទៀត","much + uncountable only; “lots” needs “of”; “many of” needs “the”")],
   ["(67)",["suitable","suited","suiting","suit"],1,V("well suited to (phrase)","very appropriate for","សមស្របណាស់សម្រាប់","after “well” + “to”: “well suitable” is wrong; suiting / suit are verb forms")],
   ["(68)",["dependent","depend","dependence","depending"],2,V("dependence on (n.)","needing something","ការពឹងផ្អែក","after “the country’s” we need a noun: dependent = adjective; depend = verb")],
   ["(69)",["assure","insure","sure","ensure"],3,V("ensure (v.)","make certain","ធានា","assure = promise someone; insure = buy insurance; sure = adjective")],
   ["(70)",["overcome","overtaken","overdone","overlooked"],0,V("overcome (v.)","successfully deal with (a problem)","យកឈ្នះ / ដោះស្រាយ","overtaken = វ៉ាជែង; overdone = ធ្វើហួស; overlooked = មើលរំលង")]
  ]}
 ]},
 {title:"Part III. Reading Comprehension", pts:"30 points", blocks:[
  {instr:"For questions 71 to 80, read the passage and answer the questions that follow.", start:71, passage:P1, gloss:GLOSS1, qs:[
   ["What is the passage mainly about?",["How to start a street business","The nature, benefits and costs of the informal economy and how to formalise it","The history of the ILO","Why taxes are too high"],1,"It defines informality, its benefits, its costs, approaches to formalisation and Cambodia’s efforts."],
   ["Which of the following is NOT given as an example of informal work?",["Street vendors","Motorbike taxi drivers","Government teachers","Construction labourers"],2,"Government teachers are formal employees and are not mentioned."],
   ["According to the International Labour Organization, about what share of the world’s workers are informal?",["About 60 percent","About 80 percent","About 40 percent","About 20 percent"],0,"“…about 60 percent of the world’s workers are employed informally.”"],
   ["According to paragraph 2, one benefit of the informal economy is that it",["pays high taxes","offers social insurance","guarantees bank loans","provides a livelihood when formal jobs are scarce"],3,"“…it provides a livelihood when formal jobs are scarce.”"],
   ["The word “recourse” in paragraph 3 is closest in meaning to",["salary","a way to get help or justice","contract","punishment"],1,"little recourse = few ways to get help when cheated."],
   ["Why do informal firms tend to stay small?",["They prefer to be small","They pay too much tax","They find it hard to obtain bank loans","They have too many workers"],2,"“Because informal firms find it hard to obtain bank loans, they tend to stay small.”"],
   ["According to paragraph 4, why do many business owners remain informal?",["Registration is costly, complicated and offers few benefits","They want to break the law","Registration is illegal","The police protect them"],0,"“…not because they wish to break the law, but because registration is costly, complicated and offers few visible benefits.”"],
   ["The word “tangible” in paragraph 4 is closest in meaning to",["secret","future","small","real and noticeable"],3,"tangible = real, can be seen or felt (ជាក់ស្តែង)."],
   ["Which approach does the writer suggest is most effective?",["Fining unregistered businesses","Simplifying procedures and linking registration to clear benefits","Closing informal markets","Raising registration fees"],1,"“Reforms that simplify procedures, reduce fees and link registration to tangible advantages … have generally proved more effective.”"],
   ["What can be inferred from the final paragraph?",["Cambodia wants to force all businesses to close","The government hopes businesses will choose to register on their own","Online registration has been cancelled","Social security is only for civil servants"],1,"“The challenge is to make formal status attractive enough that businesses choose it voluntarily.”"]
  ]},
  {instr:"For questions 81 to 88, read the passage and answer the questions that follow.", start:81, passage:P2, gloss:GLOSS2, qs:[
   ["This passage is mainly about",["the history of malaria","the causes, spread, symptoms and prevention of dengue","how to keep fish","hospital care in Cambodia"],1,"The four paragraphs cover the mosquito, the spread, the symptoms and prevention."],
   ["When do <i>Aedes</i> mosquitoes mostly bite?",["During the daytime","Only at midnight","Only in winter","Only indoors"],0,"“…bite mostly during the daytime, especially in the early morning and late afternoon.” Malaria mosquitoes bite at night (a trap)."],
   ["Where do <i>Aedes</i> mosquitoes breed?",["In dirty rivers","In the sea","In clean, still water","In dry soil"],2,"“They breed in clean, still water, such as water stored in jars…”"],
   ["According to the WHO, about how much of the world’s population is at risk of dengue?",["One tenth","All of it","One quarter","About half"],3,"“…around half of the world’s population is now at risk.”"],
   ["Which symptom is NOT mentioned in the passage?",["High fever","Severe headache","Coughing","Joint pain"],2,"Coughing is not mentioned. The others are in paragraph 3."],
   ["The word “hydrated” in paragraph 3 means",["having enough water in the body","sleeping well","eating a lot","taking medicine"],0,"well hydrated = with enough fluids (មានជាតិទឹកគ្រប់គ្រាន់)."],
   ["Why is prevention essential?",["Dengue only affects children","There is no specific medicine to cure dengue","Hospitals are too far","Mosquitoes cannot be killed"],1,"“Because there is no cure, prevention is essential.”"],
   ["Why are guppies used in water jars?",["They clean the jars","They make the water taste better","They are sold for food","They eat mosquito larvae"],3,"“…small fish, such as guppies, which eat mosquito larvae in water jars.”"]
  ]},
  {instr:"For questions 89 to 96, read the text on MANAGING DISASTER RISK. Choose the summary sentence (A–J) that best matches each paragraph. There are more summary sentences than needed.", start:89, passage:P3, gloss:GLOSS3, summaries:SUMM, letters:true, qs:[
   ["Paragraph 89",null,1,"B. Their impact “is growing” as populations expand and the climate changes."],
   ["Paragraph 90",null,5,"F. Governments “focused mainly on responding after a disaster had struck”."],
   ["Paragraph 91",null,7,"H. “Every dollar invested in prevention … can save several dollars.”"],
   ["Paragraph 92",null,9,"J. Accurate warnings in time let communities move people and protect property."],
   ["Paragraph 93",null,4,"E. Messages must be clear, use the right channels and be trusted."],
   ["Paragraph 94",null,0,"A. Land-use planning: avoid building in flood areas, protect wetlands."],
   ["Paragraph 95",null,6,"G. Village volunteers trained in first aid and rescue. I is a distractor."],
   ["Paragraph 96",null,3,"D. “Build back better” – stronger, more resilient. C is a distractor."]
  ]},
  {instr:"For questions 97 to 100, read each short paragraph and choose A, B, C or D that is the best ending.", start:97, gloss:GLOSS4, qs:[
   ["Khmer New Year is celebrated in mid-April, at the end of the harvest season, when farmers have time to rest. During the holiday, many people who work in the cities ______",["return to their home villages to celebrate with their families","work longer hours","start planting rice","travel to Europe"],0,"It’s a holiday after the harvest – city workers go home to their families. C contradicts “time to rest”."],
   ["A ministry found that many of its training courses were rarely used by staff after they returned to work. A review showed that the courses taught general theories but did not relate to the tasks staff actually performed. The ministry therefore decided to ______",["cancel all training","make the courses longer","redesign the courses around staff’s real work tasks","hire more theory teachers"],2,"The problem was the link to real tasks, so the solution connects courses to real work."],
   ["Studies show that people who drink sugary drinks every day are more likely to develop diabetes. Some countries have introduced a tax on such drinks, and in several of these countries consumption has fallen. This suggests that ______",["sugar is healthy","taxes can influence what people choose to consume","diabetes cannot be prevented","people drink more when prices rise"],1,"A tax raised prices and consumption fell → taxes affect choices. D is the opposite."],
   ["Before an important exam, some students study late into the night and sleep only a few hours. However, research shows that sleep helps the brain to store new information. Students who sleep well before an exam ______",["will forget everything","should not study at all","need to drink more coffee","are likely to remember more than those who stay up late"],3,"Sleep helps memory, so good sleepers remember more – remember this before the real RSA exam!"]
  ]}
 ]}
];

