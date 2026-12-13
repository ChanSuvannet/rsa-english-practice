const LESSON = {
id: "b1-vocabulary-01", level: "B1", track: "Vocabulary", n: 1,
title: "Government & public service",
goal: "Learn 18 key words about government and use them correctly in exam questions.",
goalKm: "រៀនពាក្យសំខាន់ៗចំនួន ១៨ អំពីរដ្ឋាភិបាល ហើយប្រើវាឲ្យបានត្រឹមត្រូវក្នុងសំណួរប្រឡង។",

learn: `<p>These words appear again and again in RSA reading passages and vocabulary questions. Learn them in groups:</p>
<ul>
<li><b>People:</b> minister, civil servant, official, citizen</li>
<li><b>Places and levels:</b> ministry, commune</li>
<li><b>Plans, rules and money:</b> policy, regulation, budget, deadline</li>
<li><b>Actions:</b> apply for, approve, implement, issue</li>
<li><b>Good governance:</b> public service, transparent, accountable, decentralisation</li>
</ul>
<p>Learn each word <b>with the words that go with it</b>: <i>apply for</i> a job, <i>approve</i> a budget,
<i>implement</i> a policy, <i>issue</i> a licence, <i>meet</i> a deadline.</p>`,

examples: [
 ["The <b>Ministry</b> of Health is responsible for hospitals.", "ministry"],
 ["The <b>Minister</b> of Health visited the new hospital.", "minister"],
 ["She has been a <b>civil servant</b> for twelve years.", "civil servant"],
 ["Every <b>citizen</b> aged 18 or over can vote.", "citizen"],
 ["The new <b>policy</b> aims to reduce plastic waste.", "policy"],
 ["The <b>regulation</b> says shops must close at 10 p.m.", "regulation"],
 ["The health <b>budget</b> increased by 10 percent.", "budget"],
 ["He <b>applied for</b> a job at the Ministry of Commerce.", "apply for"],
 ["The National Assembly <b>approved</b> the new law.", "approve"],
 ["The province will <b>implement</b> the plan next year.", "implement"],
 ["Only <b>official</b> documents are accepted. / A local <b>official</b> met the villagers.", "official"],
 ["Good <b>public services</b> make people trust the government.", "public service"],
 ["The process is <b>transparent</b>: all fees are on the website.", "transparent"],
 ["Leaders must be <b>accountable</b> for how they spend public money.", "accountable"],
 ["<b>Decentralisation</b> gives communes more power over local projects.", "decentralisation"],
 ["We must meet the <b>deadline</b> of 30 June.", "deadline"],
 ["The ministry <b>issues</b> licences to private schools.", "issue"],
 ["The <b>commune</b> council meets every month.", "commune"],
],

trap: `<p><b class="t">Trap 1 – it fits, but the meaning changes.</b> In synonym questions, some wrong options fit the sentence
but change its meaning. “The budget was <u>approved</u>” – <i>discussed</i> also fits, but only <i>officially agreed to</i>
has the same meaning. Put each option in place of the underlined word and ask: <i>is the meaning still the same?</i></p>
<p><b class="t">Trap 2 – the partner word.</b> We say <i>apply for</i> a job or a passport (and <i>apply to</i> an organisation),
<i>meet</i> a deadline, <i>issue</i> a document. Collocation questions test these partners.</p>`,

words: [
 ["ministry", "a main department of the government", "ក្រសួង"],
 ["minister", "the person in charge of a ministry", "រដ្ឋមន្ត្រី"],
 ["civil servant", "a person who works for the government", "មន្ត្រីរាជការ"],
 ["citizen", "a person who belongs to a country", "ពលរដ្ឋ"],
 ["policy", "a plan of action agreed by a government or organisation", "គោលនយោបាយ"],
 ["regulation", "an official rule", "បទប្បញ្ញត្តិ"],
 ["budget", "the money planned for a period of time", "ថវិកា"],
 ["apply for", "to ask formally for something, usually in writing", "ដាក់ពាក្យស្នើសុំ"],
 ["approve", "to officially agree to something", "អនុម័ត"],
 ["implement", "to put a plan or decision into action", "អនុវត្ត"],
 ["official", "(adj.) approved by the government; (n.) a person with a position in government", "ផ្លូវការ / មន្ត្រី"],
 ["public service", "a service the government provides to people", "សេវាសាធារណៈ"],
 ["transparent", "open and easy to check; nothing is hidden", "មានតម្លាភាព"],
 ["accountable", "having to explain your actions and take responsibility for them", "ត្រូវទទួលខុសត្រូវ"],
 ["decentralisation", "moving power from the central government to local levels", "វិមជ្ឈការ"],
 ["deadline", "the last day or time to finish something", "ថ្ងៃផុតកំណត់"],
 ["issue (v.)", "to officially give out a document", "ចេញ (ឯកសារ)"],
 ["commune", "the smallest local government area in Cambodia", "ឃុំ"],
],

qs: [
 ["The new regulation will be <u>implemented</u> next January. The underlined word is closest in meaning to",
  ["cancelled", "put into action", "written", "discussed"], 1,
  "<b>implement</b> = put a plan into action (អនុវត្ត). <i>cancelled</i> is the opposite; <i>written</i> and <i>discussed</i> happen before a rule is implemented."],
 ["The National Assembly <u>approved</u> the budget last week. The underlined word is closest in meaning to",
  ["officially agreed to", "rejected", "delayed", "prepared"], 0,
  "<b>approve</b> = officially agree to (អនុម័ត). <i>rejected</i> is the opposite; <i>delayed</i> and <i>prepared</i> fit the sentence but change the meaning."],
 ["Public officials must be <u>accountable</u> to citizens. The underlined word is closest in meaning to",
  ["friendly", "polite", "responsible for their actions", "available"], 2,
  "<b>accountable</b> = must explain and take responsibility for what you do (ត្រូវទទួលខុសត្រូវ). Officials should also be friendly and polite, but that is not the meaning of the word."],
 ["Business registration is now more <u>transparent</u>. The underlined word is closest in meaning to",
  ["expensive", "difficult", "quick", "open and easy to check"], 3,
  "<b>transparent</b> = open, nothing hidden (មានតម្លាភាព). <i>quick</i> fits the sentence, but it is a different idea."],
 ["You must ______ for a passport at least one month before you travel.",
  ["apply", "make", "submit", "register"], 0,
  "The fixed partner is <b>apply for</b> (ដាក់ពាក្យស្នើសុំ) a passport. We <i>submit</i> an application (no <i>for</i>); <i>make for</i> and <i>register for a passport</i> are not used."],
 ["The ministry will ______ new identity cards to all citizens over 15.",
  ["publish", "issue", "make out", "print out"], 1,
  "A government <b>issues</b> (ចេញ) official documents such as identity cards, passports and licences. We <i>publish</i> books or reports, not identity cards."],
 ["All reports must be sent before the ______ on 30 June.",
  ["headline", "deadline", "timeline", "guideline"], 1,
  "<b>deadline</b> = the last day to finish (ថ្ងៃផុតកំណត់). A <i>headline</i> is the title of a news story; a <i>timeline</i> is a list of events in order; a <i>guideline</i> is advice on how to do something."],
 ["Under the ______ reform, communes now manage more of their own budgets.",
  ["citizen", "deadline", "minister", "decentralisation"], 3,
  "<b>decentralisation</b> (វិមជ្ឈការ) = moving power from the centre to local levels – this is why communes manage their own budgets. The other words are not types of reform."],
 ["Every ______ has the right to receive public services without paying unofficial fees.",
  ["policy", "citizen", "budget", "regulation"], 1,
  "Only a person can have a right and receive services: <b>citizen</b> (ពលរដ្ឋ). A policy, a budget and a regulation are not people."],
 ["The government has introduced a new ______ to reduce plastic waste.",
  ["minister", "commune", "policy", "civil servant"], 2,
  "Governments introduce a <b>policy</b> (គោលនយោបាយ) – a plan of action – to solve a problem. A minister, a commune and a civil servant are not plans."],
],
};
