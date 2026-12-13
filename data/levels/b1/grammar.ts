import type { Topic } from "@/types/content";

// B1 grammar topics, 20 questions each. Ids are stable (progress is keyed by id).
export const topics: Topic[] = [
  {
    "id": "present-perfect",
    "title": "Present perfect or past simple?",
    "goal": "Choose correctly between ‘has done’ and ‘did’ in exam sentences.",
    "goalKm": "ជ្រើសរើសឲ្យបានត្រឹមត្រូវរវាង ‘has done’ និង ‘did’ ក្នុងប្រយោគប្រឡង។",
    "learn": "<p>Use the <b>past simple</b> (worked, went, did) for a finished action at a <b>finished time</b>:\n<i>yesterday, last year, in 2019, two weeks ago, when I was a student</i>.</p>\n<p>Use the <b>present perfect</b> (<b>has/have + past participle</b>: has worked, have gone) when the time is\n<b>not finished</b> or <b>not stated</b>, and the action is still important now.</p>\n<table><thead><tr><th>Past simple – finished time</th><th>Present perfect – up to now</th></tr></thead><tbody>\n<tr><td>yesterday, last week/month/year</td><td>since 2018, for ten years</td></tr>\n<tr><td>… ago (three days ago)</td><td>already, yet, just</td></tr>\n<tr><td>in + past year (in 2020)</td><td>ever, never, so far, recently</td></tr>\n<tr><td>When …? (question about a point in time)</td><td>this week / this year (not finished)</td></tr>\n</tbody></table>",
    "learnKm": "ប្រើ Past simple សម្រាប់សកម្មភាពដែលបានបញ្ចប់ នៅពេលវេលាជាក់លាក់ក្នុងអតីតកាល (yesterday, in 2019, ago)។\nប្រើ Present perfect (has/have + V3) នៅពេលដែលពេលវេលាមិនទាន់បញ្ចប់ ឬមិនបានបញ្ជាក់ ហើយលទ្ធផលនៅតែសំខាន់ពេលនេះ (since, for, already, yet)។",
    "examples": [
      [
        "The Ministry of Education <b>has opened</b> 50 new schools this year.",
        "this year is not finished → present perfect"
      ],
      [
        "The ministry <b>opened</b> 30 schools in 2021.",
        "in 2021 is finished → past simple"
      ],
      [
        "Mr Sokha <b>has worked</b> at the provincial office since 2018.",
        "since + starting point, still true now → present perfect"
      ],
      [
        "He <b>moved</b> to Phnom Penh three years ago.",
        "ago → past simple"
      ],
      [
        "<b>Have</b> you <b>sent</b> the report yet?",
        "yet in a question → present perfect"
      ]
    ],
    "trap": "<p><b class=\"t\">Trap 1 – the time word comes last.</b> The exam often puts the finished-time word at the END:\n“The committee ______ the plan <u>last Monday</u>.” Read to the end before you choose → <i>approved</i>, not <i>has approved</i>.</p>\n<p><b class=\"t\">Trap 2 – since vs for.</b> <i>since</i> + a point in time (since 2015, since Monday);\n<i>for</i> + a length of time (for ten years). Both take the present perfect when the action continues now.</p>\n<p><b class=\"t\">Trap 3 – since + clause.</b> In “Since it <u>was launched</u>, waiting times have fallen”, the part after\n<i>since</i> is a finished event, so it uses the past simple. The main clause uses the present perfect.</p>\n<p><b class=\"t\">Trap 4.</b> Never use the present perfect with <i>ago, yesterday, last …</i> or <i>in + a past year</i>.</p>",
    "words": [
      [
        "procurement",
        "buying goods and services by the government",
        "លទ្ធកម្ម"
      ],
      [
        "application",
        "a formal written request (for a job, a licence…)",
        "ពាក្យស្នើសុំ"
      ],
      [
        "survey",
        "a study that collects information by asking many people",
        "ការស្ទង់មតិ"
      ],
      [
        "provincial hall",
        "the main office of a province’s government",
        "សាលាខេត្ត"
      ],
      [
        "launch",
        "to start something new, such as a system or a service",
        "ដាក់ឲ្យដំណើរការ"
      ],
      [
        "waiting time",
        "how long people must wait",
        "រយៈពេលរង់ចាំ"
      ]
    ],
    "questions": [
      {
        "q": "Cambodia ______ a member of ASEAN since 1999.",
        "options": [
          "was",
          "has been",
          "is",
          "had"
        ],
        "answer": 1,
        "why": "<i>since 1999</i> = from a point in the past until now, so we need the present perfect <b>has been</b>. <i>was</i> would mean Cambodia is no longer a member; <i>is</i> and <i>had</i> cannot be used with <i>since</i> here."
      },
      {
        "q": "The Prime Minister ______ the new bridge in Kampong Cham last month.",
        "options": [
          "has opened",
          "have opened",
          "opens",
          "opened"
        ],
        "answer": 3,
        "why": "<i>last month</i> is a finished time, so we need the past simple <b>opened</b>. The present perfect (<i>has opened</i>) is never used with <i>last …</i>; <i>have</i> also does not agree with a singular subject."
      },
      {
        "q": "So far this year, the department ______ more than 2,000 applications.",
        "options": [
          "has received",
          "received",
          "receives",
          "was receiving"
        ],
        "answer": 0,
        "why": "<i>So far this year</i> = from January until now, and the year is not finished. This is a signal for the present perfect <b>has received</b>."
      },
      {
        "q": "Two years ago, the government ______ a new law on public procurement.",
        "options": [
          "has passed",
          "has been passed",
          "passed",
          "passes"
        ],
        "answer": 2,
        "why": "<i>Two years ago</i> is a finished time → past simple <b>passed</b>. <i>has passed</i> cannot be used with <i>ago</i>; <i>has been passed</i> is passive, but the government did the action."
      },
      {
        "q": "Sophea ______ in the Ministry of Health for ten years, and she still enjoys her job.",
        "options": [
          "has worked",
          "worked",
          "works",
          "had worked"
        ],
        "answer": 0,
        "why": "<i>for ten years</i> + <i>she still enjoys her job</i> shows the action started in the past and continues now → <b>has worked</b>. <i>worked</i> would mean she stopped; <i>works for ten years</i> is not correct English."
      },
      {
        "q": "When ______ you start working at the provincial hall?",
        "options": [
          "have",
          "did",
          "has",
          "are"
        ],
        "answer": 1,
        "why": "A question with <i>When</i> asks about a finished point in time, so it takes the past simple: <b>When did you start …?</b> <i>When have you start</i> and <i>When are you start</i> are wrong; <i>has</i> does not agree with <i>you</i>."
      },
      {
        "q": "The new online system is working well. Since it ______, waiting times at the office have fallen by half.",
        "options": [
          "launches",
          "has launched",
          "is launched",
          "was launched"
        ],
        "answer": 3,
        "why": "After <i>since</i>, we name the finished starting event in the past simple: <b>Since it was launched</b>. It is passive because the system did not launch itself – people launched it. The main clause then uses the present perfect (<i>have fallen</i>)."
      },
      {
        "q": "The provincial officers have not finished the survey ______.",
        "options": [
          "already",
          "ago",
          "yet",
          "last week"
        ],
        "answer": 2,
        "why": "In a negative present perfect sentence we use <b>yet</b> at the end: <i>have not finished … yet</i>. <i>already</i> is for positive sentences; <i>ago</i> and <i>last week</i> cannot go with the present perfect."
      },
      {
        "q": "The minister ______ to Singapore three times this year for ASEAN meetings.",
        "options": [
          "was going",
          "has been",
          "goes",
          "has gone"
        ],
        "answer": 1,
        "why": "<i>three times this year</i> = a number of visits in a time that is not finished → present perfect. <b>has been</b> means she went and came back. <i>has gone</i> means she is still there, which does not fit <i>three times</i>."
      },
      {
        "q": "In 2010, the district office ______ only five computers; now it has fifty.",
        "options": [
          "had",
          "has had",
          "has",
          "have had"
        ],
        "answer": 0,
        "why": "<i>In 2010</i> is a finished time → past simple <b>had</b>. The second part (<i>now it has fifty</i>) shows the situation has changed, so <i>has</i> or <i>has had</i> is wrong."
      },
      {
        "q": "Mr Dara ______ the Ministry of Planning in 2015 and still works there.",
        "options": [
          "has joined",
          "joins",
          "joined",
          "was joining"
        ],
        "answer": 2,
        "why": "<i>in 2015</i> is a finished time, so the action of joining takes the past simple <b>joined</b>. <i>has joined in 2015</i> is wrong: the present perfect never goes with a finished time. <i>still works there</i> describes now, not the joining."
      },
      {
        "q": "Sokha is still a teacher. How long ______ at this school?",
        "options": [
          "did she teach",
          "does she teach",
          "is she teaching",
          "has she taught"
        ],
        "answer": 3,
        "why": "<i>How long</i> + an action that continues now (<i>still a teacher</i>) → present perfect <b>has she taught</b>. <i>did she teach</i> would mean she has stopped; <i>does</i>/<i>is she teaching</i> cannot go with <i>How long</i> here."
      },
      {
        "q": "The new road ______ yet, so the bus still takes three hours.",
        "options": [
          "didn't finish",
          "doesn't finish",
          "hasn't been finished",
          "wasn't finishing"
        ],
        "answer": 2,
        "why": "<i>yet</i> in a negative sentence → present perfect. The road does not finish itself – workers finish it – so we need the passive: <b>hasn't been finished</b>."
      },
      {
        "q": "We ______ the annual report to the ministry on 3 March.",
        "options": [
          "have sent",
          "have been sent",
          "has sent",
          "sent"
        ],
        "answer": 3,
        "why": "<i>on 3 March</i> is a finished time → past simple <b>sent</b>. The present perfect cannot go with an exact past date; <i>have been sent</i> is passive and <i>has</i> does not agree with <i>We</i>."
      },
      {
        "q": "This is the first time the province ______ an international conference.",
        "options": [
          "has hosted",
          "hosted",
          "hosts",
          "was hosting"
        ],
        "answer": 0,
        "why": "After <i>This is the first time …</i> we use the present perfect: <b>has hosted</b>. This is a fixed pattern that the exam often tests."
      },
      {
        "q": "Has the director ever ______ to Laos for work?",
        "options": [
          "went",
          "been",
          "go",
          "was"
        ],
        "answer": 1,
        "why": "<i>Has … ever</i> needs a past participle. <b>been</b> is the past participle of <i>be</i> and means “gone and come back”. <i>went</i> is past simple, <i>go</i> is the base form, <i>was</i> is past simple."
      },
      {
        "q": "She ______ in Siem Reap from 2010 to 2016, and then she moved to Battambang.",
        "options": [
          "has lived",
          "lives",
          "lived",
          "has been living"
        ],
        "answer": 2,
        "why": "<i>from 2010 to 2016</i> is a finished period (she moved away), so we use the past simple <b>lived</b>. The present perfect would mean she still lives there."
      },
      {
        "q": "The number of online applications ______ every year since 2020.",
        "options": [
          "was growing",
          "grows",
          "grew",
          "has grown"
        ],
        "answer": 3,
        "why": "<i>since 2020</i> = from 2020 until now → present perfect <b>has grown</b>. The subject is <i>The number</i> (singular), so <i>has</i>."
      },
      {
        "q": "I ______ the new rules yet. Can you explain them to me?",
        "options": [
          "haven't read",
          "didn't read",
          "don't read",
          "wasn't reading"
        ],
        "answer": 0,
        "why": "<i>yet</i> at the end of a negative sentence → present perfect <b>haven't read</b>. In formal and exam English, <i>didn't read … yet</i> is not accepted."
      },
      {
        "q": "Yesterday, two officials ______ the meeting early because they had to catch a bus.",
        "options": [
          "have left",
          "left",
          "has left",
          "leave"
        ],
        "answer": 1,
        "why": "<i>Yesterday</i> is a finished time → past simple <b>left</b>. The present perfect never goes with <i>yesterday</i>."
      }
    ]
  }
];
