const LESSON = {
id: "b1-grammar-01", level: "B1", track: "Grammar", n: 1,
title: "Present perfect or past simple?",
goal: "Choose correctly between ‘has done’ and ‘did’ in exam sentences.",
goalKm: "ជ្រើសរើសឲ្យបានត្រឹមត្រូវរវាង ‘has done’ និង ‘did’ ក្នុងប្រយោគប្រឡង។",

learn: `<p>Use the <b>past simple</b> (worked, went, did) for a finished action at a <b>finished time</b>:
<i>yesterday, last year, in 2019, two weeks ago, when I was a student</i>.</p>
<p>Use the <b>present perfect</b> (<b>has/have + past participle</b>: has worked, have gone) when the time is
<b>not finished</b> or <b>not stated</b>, and the action is still important now.</p>
<table><thead><tr><th>Past simple – finished time</th><th>Present perfect – up to now</th></tr></thead><tbody>
<tr><td>yesterday, last week/month/year</td><td>since 2018, for ten years</td></tr>
<tr><td>… ago (three days ago)</td><td>already, yet, just</td></tr>
<tr><td>in + past year (in 2020)</td><td>ever, never, so far, recently</td></tr>
<tr><td>When …? (question about a point in time)</td><td>this week / this year (not finished)</td></tr>
</tbody></table>`,
learnKm: `ប្រើ Past simple សម្រាប់សកម្មភាពដែលបានបញ្ចប់ នៅពេលវេលាជាក់លាក់ក្នុងអតីតកាល (yesterday, in 2019, ago)។
ប្រើ Present perfect (has/have + V3) នៅពេលដែលពេលវេលាមិនទាន់បញ្ចប់ ឬមិនបានបញ្ជាក់ ហើយលទ្ធផលនៅតែសំខាន់ពេលនេះ (since, for, already, yet)។`,

examples: [
 ["The Ministry of Education <b>has opened</b> 50 new schools this year.", "this year is not finished → present perfect"],
 ["The ministry <b>opened</b> 30 schools in 2021.", "in 2021 is finished → past simple"],
 ["Mr Sokha <b>has worked</b> at the provincial office since 2018.", "since + starting point, still true now → present perfect"],
 ["He <b>moved</b> to Phnom Penh three years ago.", "ago → past simple"],
 ["<b>Have</b> you <b>sent</b> the report yet?", "yet in a question → present perfect"],
],

trap: `<p><b class="t">Trap 1 – the time word comes last.</b> The exam often puts the finished-time word at the END:
“The committee ______ the plan <u>last Monday</u>.” Read to the end before you choose → <i>approved</i>, not <i>has approved</i>.</p>
<p><b class="t">Trap 2 – since vs for.</b> <i>since</i> + a point in time (since 2015, since Monday);
<i>for</i> + a length of time (for ten years). Both take the present perfect when the action continues now.</p>
<p><b class="t">Trap 3 – since + clause.</b> In “Since it <u>was launched</u>, waiting times have fallen”, the part after
<i>since</i> is a finished event, so it uses the past simple. The main clause uses the present perfect.</p>
<p><b class="t">Trap 4.</b> Never use the present perfect with <i>ago, yesterday, last …</i> or <i>in + a past year</i>.</p>`,

words: [
 ["procurement", "buying goods and services by the government", "លទ្ធកម្ម"],
 ["application", "a formal written request (for a job, a licence…)", "ពាក្យស្នើសុំ"],
 ["survey", "a study that collects information by asking many people", "ការស្ទង់មតិ"],
 ["provincial hall", "the main office of a province’s government", "សាលាខេត្ត"],
 ["launch", "to start something new, such as a system or a service", "ដាក់ឲ្យដំណើរការ"],
 ["waiting time", "how long people must wait", "រយៈពេលរង់ចាំ"],
],

qs: [
 ["Cambodia ______ a member of ASEAN since 1999.",
  ["was", "has been", "is", "had"], 1,
  "<i>since 1999</i> = from a point in the past until now, so we need the present perfect <b>has been</b>. <i>was</i> would mean Cambodia is no longer a member; <i>is</i> and <i>had</i> cannot be used with <i>since</i> here."],
 ["The Prime Minister ______ the new bridge in Kampong Cham last month.",
  ["has opened", "have opened", "opens", "opened"], 3,
  "<i>last month</i> is a finished time, so we need the past simple <b>opened</b>. The present perfect (<i>has opened</i>) is never used with <i>last …</i>; <i>have</i> also does not agree with a singular subject."],
 ["So far this year, the department ______ more than 2,000 applications.",
  ["has received", "received", "receives", "was receiving"], 0,
  "<i>So far this year</i> = from January until now, and the year is not finished. This is a signal for the present perfect <b>has received</b>."],
 ["Two years ago, the government ______ a new law on public procurement.",
  ["has passed", "has been passed", "passed", "passes"], 2,
  "<i>Two years ago</i> is a finished time → past simple <b>passed</b>. <i>has passed</i> cannot be used with <i>ago</i>; <i>has been passed</i> is passive, but the government did the action."],
 ["Sophea ______ in the Ministry of Health for ten years, and she still enjoys her job.",
  ["has worked", "worked", "works", "had worked"], 0,
  "<i>for ten years</i> + <i>she still enjoys her job</i> shows the action started in the past and continues now → <b>has worked</b>. <i>worked</i> would mean she stopped; <i>works for ten years</i> is not correct English."],
 ["When ______ you start working at the provincial hall?",
  ["have", "did", "has", "are"], 1,
  "A question with <i>When</i> asks about a finished point in time, so it takes the past simple: <b>When did you start …?</b> <i>When have you start</i> and <i>When are you start</i> are wrong; <i>has</i> does not agree with <i>you</i>."],
 ["The new online system is working well. Since it ______, waiting times at the office have fallen by half.",
  ["launches", "has launched", "is launched", "was launched"], 3,
  "After <i>since</i>, we name the finished starting event in the past simple: <b>Since it was launched</b>. It is passive because the system did not launch itself – people launched it. The main clause then uses the present perfect (<i>have fallen</i>)."],
 ["The provincial officers have not finished the survey ______.",
  ["already", "ago", "yet", "last week"], 2,
  "In a negative present perfect sentence we use <b>yet</b> at the end: <i>have not finished … yet</i>. <i>already</i> is for positive sentences; <i>ago</i> and <i>last week</i> cannot go with the present perfect."],
 ["The minister ______ to Singapore three times this year for ASEAN meetings.",
  ["was going", "has been", "goes", "has gone"], 1,
  "<i>three times this year</i> = a number of visits in a time that is not finished → present perfect. <b>has been</b> means she went and came back. <i>has gone</i> means she is still there, which does not fit <i>three times</i>."],
 ["In 2010, the district office ______ only five computers; now it has fifty.",
  ["had", "has had", "has", "have had"], 0,
  "<i>In 2010</i> is a finished time → past simple <b>had</b>. The second part (<i>now it has fifty</i>) shows the situation has changed, so <i>has</i> or <i>has had</i> is wrong."],
],
};
