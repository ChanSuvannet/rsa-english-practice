import type { Passage } from "@/types/content";

// B1 reading passages. Ids are stable (progress is keyed by id): never rename a published id.
export const passages: Passage[] = [
  {
    "id": "main-idea",
    "title": "One Window for Public Services",
    "skill": "Main idea",
    "goal": "Find the main idea of a passage and of each paragraph, and avoid options that are too narrow or too broad.",
    "goalKm": "ស្វែងរកគំនិតចម្បងនៃអត្ថបទ និងនៃកថាខណ្ឌនីមួយៗ ហើយជៀសវាងចម្លើយដែលតូចពេក ឬធំទូលាយពេក។",
    "learn": "<p>The <b>main idea</b> is the one most important point the writer wants you to understand.\nEverything else – numbers, examples, names – <b>supports</b> it.</p>\n<p><b>How to find it:</b></p>\n<ul>\n<li>Read the <b>title</b>, then the <b>first and last sentence</b> of each paragraph. The main idea of a paragraph is\noften its first sentence, called the <b>topic sentence</b>.</li>\n<li>Ask two questions: <i>What is this mostly about?</i> and <i>What does the writer say about it?</i></li>\n<li>Check your answer: it must cover the <b>whole</b> text (or the whole paragraph), not just one part of it.</li>\n</ul>\n<p>Look at this short paragraph: <i>“Clean water improves health. Families with clean water get sick less often.\nTheir children miss fewer days of school, and parents spend less money on medicine.”</i></p>",
    "learnKm": "គំនិតចម្បង គឺជាចំណុចសំខាន់បំផុតមួយ ដែលអ្នកនិពន្ធចង់ឲ្យអ្នកយល់។ ជាញឹកញាប់ វានៅក្នុងប្រយោគទីមួយនៃកថាខណ្ឌ (topic sentence)។\nចម្លើយត្រឹមត្រូវត្រូវគ្របដណ្ដប់អត្ថបទទាំងមូល មិនមែនត្រឹមតែព័ត៌មានលម្អិតមួយទេ។",
    "examples": [
      [
        "<b>Main idea:</b> <i>Clean water improves health.</i>",
        "the topic sentence – the other sentences explain it"
      ],
      [
        "<b>Supporting detail:</b> <i>Children miss fewer days of school.</i>",
        "one example that supports the main idea"
      ],
      [
        "<b>Too narrow:</b> <i>Parents spend less money on medicine.</i>",
        "true, but only one detail"
      ],
      [
        "<b>Too broad:</b> <i>Health problems around the world.</i>",
        "much bigger than what the paragraph talks about"
      ]
    ],
    "trap": "<p><b class=\"t\">Trap 1 – too narrow.</b> The option is true, but it only mentions one detail or example.</p>\n<p><b class=\"t\">Trap 2 – too broad.</b> The option is about a much bigger topic than the text\n(for example “Problems in Asia” for a text about one Cambodian public service).</p>\n<p><b class=\"t\">Trap 3 – not stated.</b> The option sounds sensible, but the passage never says it. Always find the words\nin the text that support your answer.</p>",
    "passage": "<h3>One Window for Public Services</h3>\n<p><span class=\"pn\">[1]</span> In the past, people who needed a simple public service, such as a business licence or a building\npermit, often had to visit several offices. Each office had its own forms, its own fees and its own opening hours. A task that\nshould take one morning could take many weeks, and people were never sure how much they would have to pay.</p>\n<p><span class=\"pn\">[2]</span> To solve this problem, Cambodia has opened One Window Service Offices in many districts. The idea is\nsimple: citizens go to one place, speak to one officer and pay one fee. The office shows a list of services, the official fee\nfor each one and the number of days it should take. Behind the counter, the staff send the papers to the right departments, so\ncitizens do not have to.</p>\n<p><span class=\"pn\">[3]</span> The offices have brought clear benefits. Waiting times are shorter, and because prices are written on\nthe wall, there is less room for unofficial payments. Many offices also have a box or a telephone number for complaints, and\nofficers know that their work can be checked. Business owners say that they can now plan better because they know when their\ndocuments will be ready.</p>\n<p><span class=\"pn\">[4]</span> However, the system still faces challenges. Some offices do not have enough trained staff, and in rural\nareas many people do not know that the service exists. The next step, officials say, is to put more services online, so that\npeople can apply from their phones without travelling at all.</p>",
    "words": [
      [
        "licence",
        "an official paper that allows you to do something, e.g. run a business",
        "អាជ្ញាប័ណ្ណ"
      ],
      [
        "permit",
        "an official paper that gives permission, e.g. to build a house",
        "លិខិតអនុញ្ញាត"
      ],
      [
        "fee",
        "money you pay for a service",
        "កម្រៃសេវា"
      ],
      [
        "counter",
        "the long table in an office where staff serve people",
        "បញ្ជរ"
      ],
      [
        "unofficial payment",
        "extra money paid that is not part of the official price",
        "ការបង់ប្រាក់ក្រៅផ្លូវការ"
      ],
      [
        "complaint",
        "a statement that you are not happy with something",
        "ពាក្យបណ្ដឹង"
      ],
      [
        "rural",
        "of the countryside, not the city",
        "ជនបទ"
      ],
      [
        "topic sentence",
        "the sentence that gives the main idea of a paragraph",
        "ប្រយោគប្រធានបទ"
      ]
    ],
    "questions": [
      {
        "q": "What is the main idea of the whole passage?",
        "options": [
          "Business licences in Cambodia are expensive.",
          "One Window Service Offices have made public services simpler, although some problems remain.",
          "People in rural areas do not use public services.",
          "All public services in Cambodia will soon be online."
        ],
        "answer": 1,
        "why": "The passage describes the old problem [1], the offices [2], their benefits [3] and remaining challenges [4]. Only <b>B</b> covers all of this. A is not stated; C is too narrow and not exactly what [4] says; D is only a plan in the last sentence."
      },
      {
        "q": "Which is the best title for the passage?",
        "options": [
          "The History of District Offices",
          "How to Get a Building Permit",
          "One Place, One Officer, One Fee",
          "Complaints About Civil Servants"
        ],
        "answer": 2,
        "why": "<b>One Place, One Officer, One Fee</b> sums up the One Window idea that the whole passage is about (paragraph 2: “go to one place, speak to one officer and pay one fee”). The other titles are about one small detail or a topic the passage does not discuss."
      },
      {
        "q": "Paragraph 1 is mainly about",
        "options": [
          "the old system, which was slow and unclear",
          "the cost of building a house",
          "the opening hours of ministries",
          "how to fill in forms"
        ],
        "answer": 0,
        "why": "Paragraph 1 says people “had to visit several offices”, the task “could take many weeks” and people “were never sure how much they would have to pay” – the old system was <b>slow and unclear</b>. The other options are single details."
      },
      {
        "q": "What is the main idea of paragraph 2?",
        "options": [
          "Citizens must speak to many different officers.",
          "Staff send papers to the right departments.",
          "The office shows a list of services.",
          "The offices let citizens get services in one place."
        ],
        "answer": 3,
        "why": "The paragraph explains the One Window idea: “citizens go to one place, speak to one officer and pay one fee” → <b>D</b>. B and C are true but only supporting details (too narrow); A is the opposite of the text."
      },
      {
        "q": "Which sentence is the topic sentence of paragraph 3?",
        "options": [
          "The offices have brought clear benefits.",
          "Waiting times are shorter.",
          "Many offices also have a box or a telephone number for complaints.",
          "Business owners say that they can now plan better."
        ],
        "answer": 0,
        "why": "The first sentence, <b>“The offices have brought clear benefits”</b>, gives the main idea. The next sentences are examples of those benefits."
      },
      {
        "q": "In paragraph 3, the fact that prices are written on the wall is",
        "options": [
          "the main idea of the whole passage",
          "a detail that supports the main idea of the paragraph",
          "a problem with the system",
          "the writer’s opinion about fees"
        ],
        "answer": 1,
        "why": "Prices on the wall are one example of a benefit (less room for unofficial payments). It <b>supports</b> the topic sentence “The offices have brought clear benefits”; it is not the main idea itself."
      },
      {
        "q": "Paragraph 4 is mainly about",
        "options": [
          "the benefits of the offices",
          "why people do not like phones",
          "problems that remain and the next step",
          "training for business owners"
        ],
        "answer": 2,
        "why": "Paragraph 4 begins “However, the system still faces challenges” and ends with “The next step … is to put more services online” → <b>C</b>. Benefits were paragraph 3; phones and training for business owners are not the topic."
      },
      {
        "q": "Which option is TOO NARROW to be the main idea of the passage?",
        "options": [
          "One Window offices have changed how citizens receive public services.",
          "One Window offices have improved services, but challenges remain.",
          "Public services have become simpler through one-window offices.",
          "Many offices have a box for complaints."
        ],
        "answer": 3,
        "why": "A complaints box is only one small detail from paragraph 3, so <b>D</b> is too narrow. A, B and C all describe the passage as a whole."
      },
      {
        "q": "Which statement is NOT stated in the passage?",
        "options": [
          "The offices show the official fee for each service.",
          "Some offices do not have enough trained staff.",
          "One Window offices have ended all unofficial payments in Cambodia.",
          "Officials want to put more services online."
        ],
        "answer": 2,
        "why": "The passage says there is “<i>less room</i> for unofficial payments”, not that they have ended. <b>C</b> goes further than the text. A is in [2], B and D are in [4]."
      },
      {
        "q": "Why did the writer write this passage?",
        "options": [
          "to explain a public service reform and its results",
          "to advertise a mobile phone app",
          "to complain about district officers",
          "to teach readers how to start a business"
        ],
        "answer": 0,
        "why": "The writer explains the problem, the One Window reform, its benefits and its challenges, so the purpose is <b>to explain a reform and its results</b>. Phones are mentioned only once, and the tone is not a complaint."
      }
    ]
  }
];
