import type { ExamBank } from "@/types/content";

// B1 exam bank. Separate from practice questions. APPEND ONLY with stable ids
// (g-NNN grammar, v-NNN vocabulary, r-NN reading passages); a saved exam draw refers to these ids.
// Tags: grammar → topic id, vocabulary → word, reading → skill.
export const exam: ExamBank = {
  "grammar": [
    {
      "id": "g-001",
      "tag": "present-perfect",
      "q": "Prices in the market ______ a lot since last year.",
      "options": [
        "have risen",
        "rose",
        "rise",
        "were rising"
      ],
      "answer": 0,
      "why": "<i>since last year</i> = from then until now → present perfect <b>have risen</b>."
    },
    {
      "id": "g-002",
      "tag": "present-perfect",
      "q": "The committee ______ its decision three days ago.",
      "options": [
        "has announced",
        "announced",
        "has been announced",
        "announces"
      ],
      "answer": 1,
      "why": "<i>three days ago</i> is a finished time → past simple <b>announced</b>. The present perfect never goes with <i>ago</i>."
    },
    {
      "id": "g-003",
      "tag": "present-perfect",
      "q": "So far, more than 500 farmers ______ the training course.",
      "options": [
        "completed",
        "complete",
        "have completed",
        "were completing"
      ],
      "answer": 2,
      "why": "<i>So far</i> = up to now → present perfect <b>have completed</b>."
    },
    {
      "id": "g-004",
      "tag": "present-perfect",
      "q": "When ______ the new ID card system?",
      "options": [
        "has the ministry introduced",
        "the ministry introduced",
        "does the ministry introduced",
        "did the ministry introduce"
      ],
      "answer": 3,
      "why": "A <i>When</i> question asks about a finished point in time → past simple question form <b>did the ministry introduce</b>."
    },
    {
      "id": "g-005",
      "tag": "present-perfect",
      "q": "I ______ this kind of form before. Can you help me?",
      "options": [
        "have never filled in",
        "never fill in",
        "am never filling in",
        "was never filling in"
      ],
      "answer": 0,
      "why": "<i>never … before</i> = in my whole life up to now → present perfect <b>have never filled in</b>."
    },
    {
      "id": "g-006",
      "tag": "present-perfect",
      "q": "The ministry ______ the results yet.",
      "options": [
        "didn't publish",
        "hasn't published",
        "doesn't publish",
        "wasn't publishing"
      ],
      "answer": 1,
      "why": "Negative + <i>yet</i> → present perfect <b>hasn't published</b>."
    },
    {
      "id": "g-007",
      "tag": "present-perfect",
      "q": "Mr Vuthy ______ for the provincial hall since he graduated.",
      "options": [
        "works",
        "worked",
        "has worked",
        "is working"
      ],
      "answer": 2,
      "why": "<i>since he graduated</i> = from that time until now → present perfect <b>has worked</b>."
    },
    {
      "id": "g-008",
      "tag": "present-perfect",
      "q": "The flood ______ many roads last October.",
      "options": [
        "has damaged",
        "damages",
        "has been damaged",
        "damaged"
      ],
      "answer": 3,
      "why": "<i>last October</i> is a finished time → past simple <b>damaged</b>."
    },
    {
      "id": "g-009",
      "tag": "present-perfect",
      "q": "Over the past five years, Cambodia ______ several new trade agreements.",
      "options": [
        "has signed",
        "signs",
        "is signing",
        "sign"
      ],
      "answer": 0,
      "why": "<i>Over the past five years</i> = a period up to now → present perfect <b>has signed</b>."
    },
    {
      "id": "g-010",
      "tag": "present-perfect",
      "q": "She ______ her degree in 2018.",
      "options": [
        "has finished",
        "finished",
        "has been finishing",
        "finishes"
      ],
      "answer": 1,
      "why": "<i>in 2018</i> is a finished time → past simple <b>finished</b>."
    }
  ],
  "vocabulary": [
    {
      "id": "v-001",
      "tag": "implement",
      "q": "The new regulation will be <u>implemented</u> next January. The underlined word is closest in meaning to",
      "options": [
        "cancelled",
        "put into action",
        "written",
        "discussed"
      ],
      "answer": 1,
      "why": "<b>implement</b> = put a plan into action (អនុវត្ត). <i>cancelled</i> is the opposite; <i>written</i> and <i>discussed</i> happen before a rule is implemented."
    },
    {
      "id": "v-002",
      "tag": "approve",
      "q": "The National Assembly <u>approved</u> the budget last week. The underlined word is closest in meaning to",
      "options": [
        "officially agreed to",
        "rejected",
        "delayed",
        "prepared"
      ],
      "answer": 0,
      "why": "<b>approve</b> = officially agree to (អនុម័ត). <i>rejected</i> is the opposite; <i>delayed</i> and <i>prepared</i> fit the sentence but change the meaning."
    },
    {
      "id": "v-003",
      "tag": "accountable",
      "q": "Public officials must be <u>accountable</u> to citizens. The underlined word is closest in meaning to",
      "options": [
        "friendly",
        "polite",
        "responsible for their actions",
        "available"
      ],
      "answer": 2,
      "why": "<b>accountable</b> = must explain and take responsibility for what you do (ត្រូវទទួលខុសត្រូវ). Officials should also be friendly and polite, but that is not the meaning of the word."
    },
    {
      "id": "v-004",
      "tag": "transparent",
      "q": "Business registration is now more <u>transparent</u>. The underlined word is closest in meaning to",
      "options": [
        "expensive",
        "difficult",
        "quick",
        "open and easy to check"
      ],
      "answer": 3,
      "why": "<b>transparent</b> = open, nothing hidden (មានតម្លាភាព). <i>quick</i> fits the sentence, but it is a different idea."
    },
    {
      "id": "v-005",
      "tag": "apply for",
      "q": "You must ______ for a passport at least one month before you travel.",
      "options": [
        "apply",
        "make",
        "submit",
        "register"
      ],
      "answer": 0,
      "why": "The fixed partner is <b>apply for</b> (ដាក់ពាក្យស្នើសុំ) a passport. We <i>submit</i> an application (no <i>for</i>); <i>make for</i> and <i>register for a passport</i> are not used."
    },
    {
      "id": "v-006",
      "tag": "issue",
      "q": "The ministry will ______ new identity cards to all citizens over 15.",
      "options": [
        "publish",
        "issue",
        "make out",
        "print out"
      ],
      "answer": 1,
      "why": "A government <b>issues</b> (ចេញ) official documents such as identity cards, passports and licences. We <i>publish</i> books or reports, not identity cards."
    },
    {
      "id": "v-007",
      "tag": "deadline",
      "q": "All reports must be sent before the ______ on 30 June.",
      "options": [
        "headline",
        "timeline",
        "deadline",
        "guideline"
      ],
      "answer": 2,
      "why": "<b>deadline</b> = the last day to finish (ថ្ងៃផុតកំណត់). A <i>headline</i> is the title of a news story; a <i>timeline</i> is a list of events in order; a <i>guideline</i> is advice on how to do something."
    },
    {
      "id": "v-008",
      "tag": "decentralisation",
      "q": "Under the ______ reform, communes now manage more of their own budgets.",
      "options": [
        "citizen",
        "deadline",
        "minister",
        "decentralisation"
      ],
      "answer": 3,
      "why": "<b>decentralisation</b> (វិមជ្ឈការ) = moving power from the centre to local levels – this is why communes manage their own budgets. The other words are not types of reform."
    },
    {
      "id": "v-009",
      "tag": "citizen",
      "q": "Every ______ has the right to receive public services without paying unofficial fees.",
      "options": [
        "policy",
        "citizen",
        "budget",
        "regulation"
      ],
      "answer": 1,
      "why": "Only a person can have a right and receive services: <b>citizen</b> (ពលរដ្ឋ). A policy, a budget and a regulation are not people."
    },
    {
      "id": "v-010",
      "tag": "policy",
      "q": "The government has introduced a new ______ to reduce plastic waste.",
      "options": [
        "minister",
        "commune",
        "policy",
        "civil servant"
      ],
      "answer": 2,
      "why": "Governments introduce a <b>policy</b> (គោលនយោបាយ) – a plan of action – to solve a problem. A minister, a commune and a civil servant are not plans."
    }
  ],
  "reading": []
};
