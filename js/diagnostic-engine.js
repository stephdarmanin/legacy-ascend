/* Legacy Ascend archetype diagnostic: shared engine.
   Loaded by diagnostic.html in the browser and required by api/diagnostic.js on the server,
   so the questions, scoring and stall patterns have one source of truth. */
/*
  Seven archetypes, 7 statements each, 49 statements in 7 sections of 7, plus 2 reflection questions.
  Every statement belongs to one section and one archetype. Each section has one statement per archetype.
  Change a name, statement or stall pattern here and everything updates.
*/
var ARCHETYPES = [
  { key:"catalyst", name:"The Catalyst",
    blurb:"Action-led. Moves first, sets the pace and owns outcomes. Bottlenecks: sustained pace without recovery, tight control of decisions, targets that reset after each win." },
  { key:"maestro", name:"The Maestro",
    blurb:"Expressive and persuasive. Reads the room and builds buy-in fast. Bottlenecks: approval shaping decisions, hard messages softened, follow-through thinning after the launch." },
  { key:"sensei", name:"The Sensei",
    blurb:"People-centred. Builds trust quickly and develops capability in others. Bottlenecks: over-commitment, own goals pushed to the margins, needs left unstated." },
  { key:"visionary", name:"The Visionary",
    blurb:"Idea-led. Sees possibilities early and makes them tangible. Bottlenecks: open loops, shifting direction, an operating rhythm that lags the vision." },
  { key:"architect", name:"The Architect",
    blurb:"Evidence-led. Tests assumptions and designs systems that hold at scale. Bottlenecks: waiting for complete information, refining past release, the human side treated as secondary." },
  { key:"grandmaster", name:"The Grandmaster",
    blurb:"Strategy-led. Reads incentives, timing and influence several moves ahead. Bottlenecks: withheld reasoning, limited disclosure, position becoming the objective." },
  { key:"anchor", name:"The Anchor",
    blurb:"Reliability-led. Delivers consistently and protects what works. Bottlenecks: proven methods outlasting their conditions, contributions going unseen, duty crowding out preference." }
];

var SECTIONS = [
  { title:"How you decide", intro:"How you weigh risk, speed and evidence when a choice is in front of you." },
  { title:"How you communicate and connect", intro:"How you come across, and how you build trust with the people around you." },
  { title:"How you perform under pressure", intro:"What tends to happen when the stakes rise and your reserves run low." },
  { title:"Where your patterns started", intro:"The habits behind your day-to-day choices often took shape early. These statements look at what shaped yours. There are no right or wrong answers." },
  { title:"Where you get stuck", intro:"The patterns that slow progress, even when you are performing well." },
  { title:"How you perform at your best", intro:"What gives you energy, and the conditions where you do your best work." },
  { title:"Belonging and purpose", intro:"How connected you feel to your work, your people and what you are building." }
];

var SCALE = ["Strongly disagree","Disagree","Neutral","Agree","Strongly agree"];

/* [archetype index, statement, reworded statement]
   0 catalyst, 1 maestro, 2 sensei, 3 visionary, 4 architect, 5 grandmaster, 6 anchor */
var QUESTIONS = [
  /* Section 1: How you decide */
  [0,"I make decisions quickly and adjust once I am moving.",
     "I decide fast and correct course along the way."],
  [3,"I am drawn to bold options that most people would call a risk.",
     "I tend to back the ambitious choice that others see as too risky."],
  [6,"I prefer to rely on approaches that have already proven to work.",
     "I tend to choose methods with a track record."],
  [2,"I weigh the impact on people before I consider the numbers.",
     "The effect on people comes first when I weigh a decision, ahead of the figures."],
  [5,"Before I make a move, I consider who holds influence and how the timing will play out.",
     "Before acting, I think through who has influence and what the right moment is."],
  [1,"I test an idea on the room before I commit, and the reaction shapes my decision.",
     "I float an idea with people first, and how they respond shapes what I decide."],
  [4,"I want the evidence in front of me before I commit to a significant decision.",
     "I need to see the data before I make a major commitment."],
  /* Section 2: How you communicate and connect */
  [1,"I naturally adjust my energy and message to suit whoever is in the room.",
     "I read the room and shift how I speak to match it."],
  [4,"I prefer to explain my reasoning step by step so it can be tested.",
     "I like to lay out my logic in order so others can check it."],
  [0,"I get straight to the point, even when the message is uncomfortable.",
     "I say what needs saying directly, even when it is hard to hear."],
  [3,"I find it easy to describe a future that other people want to be part of.",
     "I can paint a picture of what is possible that others get excited about."],
  [6,"I contribute when invited, and I am more comfortable listening than leading the discussion.",
     "I speak up when asked, and I would rather listen than drive the conversation."],
  [2,"People often tell me things they do not tell others.",
     "Others tend to confide in me more than they confide in most people."],
  [5,"I am selective about what I share and when I share it.",
     "I choose carefully which information to share, and at what moment."],
  /* Section 3: How you perform under pressure */
  [2,"Under pressure, I take on extra to protect the people around me.",
     "When stakes rise, I pick up additional load so others are shielded."],
  [5,"Under pressure, I step back and watch how the situation develops before I act.",
     "When stakes are high, I hold back and observe how things unfold."],
  [1,"When things get tense, I use humour or charm to keep the mood up.",
     "In a tense moment, I try to lift the energy with charm or humour."],
  [4,"Under pressure, I slow down and go back over the details.",
     "When the stakes go up, I slow right down and recheck everything."],
  [0,"When pressure rises, I take control and push the pace.",
     "Under pressure, I take charge and move faster."],
  [3,"When pressure rises, my mind turns to a new direction or a fresh option.",
     "Under strain, I start thinking about a different approach."],
  [6,"When pressure rises, I fall back on routine and the process I trust.",
     "Under strain, I rely on familiar routines and established process."],
  /* Section 4: Where your patterns started */
  [3,"I was the one with the ideas growing up, and being seen that way still matters to me.",
     "As a young person I was known for my ideas, and that reputation still matters to me."],
  [6,"I learned early that being dependable was how I earned trust, and I still hold myself to it.",
     "Early in life I found that reliability earned trust, and I still hold that standard."],
  [2,"I learned early that looking after others was how I earned my place.",
     "From an early age, caring for others was how I found my place."],
  [5,"I learned early that it pays to understand how a situation works before acting in it.",
     "From early on I saw the value in reading a situation before stepping into it."],
  [1,"I learned early that being liked by the room opens doors, and I still notice how I land.",
     "Growing up, I saw that being well liked created opportunities, and I still pay attention to the impression I make."],
  [4,"I learned early that getting it right mattered more than getting it done fast, and I still check twice.",
     "Early on I took on board that accuracy mattered more than speed, and I still double-check my work."],
  [0,"I learned early that results earn respect, and I still measure myself that way.",
     "From a young age I saw that achievement earned respect, and I still judge myself by results."],
  /* Section 5: Where you get stuck */
  [4,"I delay decisions or releases while I wait for more information or a better result.",
     "I hold off on deciding or delivering until I feel more certain or have it more polished."],
  [0,"I find it hard to step back and let others lead, even when I know I should.",
     "Even when I know I should, I struggle to hand over the lead."],
  [3,"I often have several initiatives open at once and struggle to close them.",
     "I tend to have many projects in progress and find it hard to finish them."],
  [6,"I stay with a way of working longer than I should, even when conditions have changed.",
     "I keep to familiar methods even after the situation has moved on."],
  [2,"I say yes to requests even when my own workload is already full.",
     "I agree to more even when I do not have the capacity."],
  [5,"I find it hard to show my full thinking, even to people I trust.",
     "Even with people I trust, I find it difficult to share all of my reasoning."],
  [1,"I can soften a hard message until it stops making its point.",
     "I tend to cushion difficult messages until they lose their impact."],
  /* Section 6: How you perform at your best */
  [5,"I enjoy working out how to bring the right people and resources together at the right time.",
     "I like figuring out how to align the right people and resources at just the right moment."],
  [1,"I get energy from presenting, persuading or leading a group.",
     "Presenting, persuading or leading a group gives me energy."],
  [4,"I find real satisfaction in a well-designed system that works as intended.",
     "A well-built system working exactly as designed gives me real satisfaction."],
  [0,"I do my best work when there is a clear target and room to move fast.",
     "I perform best with a defined goal and the freedom to move quickly."],
  [3,"I do my best work when I am building something new, with room to explore.",
     "I do best when creating something new and having space to experiment."],
  [6,"I do my best work in a stable environment where I know what is expected of me.",
     "I perform best when the environment is stable and expectations are clear."],
  [2,"I get the most satisfaction from watching someone I have developed succeed.",
     "Nothing satisfies me more than seeing someone I have helped develop succeed."],
  /* Section 7: Belonging and purpose */
  [6,"I feel most aligned when I am a dependable part of something that lasts.",
     "I feel most connected when I am a reliable part of something enduring."],
  [2,"I feel most aligned when my work makes a difference to individual people.",
     "My work feels most purposeful when it helps specific people."],
  [5,"I feel most aligned when I am in a position to shape outcomes that matter.",
     "I feel most connected to my purpose when I am placed to influence results that matter."],
  [1,"I feel most connected to my work when people respond to it with energy.",
     "I feel closest to my work when others react to it with enthusiasm."],
  [4,"I feel most aligned when my work stands up to scrutiny and lasts.",
     "My work feels purposeful when it holds up under close examination and endures."],
  [0,"I feel most aligned with my purpose when I am achieving something measurable.",
     "My sense of purpose is strongest when I am delivering something measurable."],
  [3,"I feel most aligned when my work is moving towards something bigger than today's tasks.",
     "I feel at my best when my work is heading towards a larger picture than the daily list."]
];

/* Two closing statements. Not scored for archetype. Used as qualification signals. */
var CLOSING = [
  { key:"readiness", text:"I am ready to take focused action on my goals in the next 90 days.",
    alt:"Over the next three months, I am prepared to actively work on what I want to achieve." },
  { key:"growth", text:"I believe my habits and patterns can change with the right support.",
    alt:"I think I can change the way I habitually behave and think, if I have good support." }
];

/* Four multiple choice reflection questions, shown between sections after statement "after". Not scored for archetype.
   Used to open the sustainable success conversation (reward, recovery, burnout risk). */
var CHOICES = [
 {
  "key": "riskstance",
  "after": 7,
  "label": "A moment to reflect",
  "text": "A high-stakes opportunity comes up and the outcome is uncertain. What do you usually do?",
  "alt": "An opportunity with a big upside and an uncertain result lands in front of you. How do you usually respond?",
  "options": [
   "Move early and back myself, because the upside justifies the risk",
   "Commit once I have capped the downside",
   "Wait for stronger signals before committing",
   "Reduce my exposure first, then proceed",
   "Pass unless the outcome is close to certain"
  ]
 },
 {
  "key": "driver",
  "after": 21,
  "label": "A moment to reflect",
  "text": "Looking back over your career, what has driven your biggest decisions most?",
  "alt": "Over the years, what has pushed your most important decisions more than anything else?",
  "options": [
   "Proving what I am capable of",
   "Protecting what I have built",
   "Building something that outlasts me",
   "Being valued by the people around me",
   "Having the freedom to choose my own path"
  ]
 },
 {
  "key": "firstmove",
  "after": 28,
  "label": "A moment to reflect",
  "text": "You have just achieved what you once believed was out of reach. What do you do first?",
  "alt": "A goal you once thought was impossible is now done. What is the first thing you do?",
  "options": [
   "Start planning the next goal",
   "Review what it took and what worked",
   "Rest properly, starting with sleep",
   "Block out time with the people closest to me",
   "Mark it with a reward or a celebration"
  ]
 },
 {
  "key": "easeoff",
  "after": 42,
  "label": "A moment to reflect",
  "text": "Over a long, demanding stretch, how do you decide when to ease off?",
  "alt": "During a long run of hard work, how do you know when it is time to slow down?",
  "options": [
   "Something forces it, such as illness, a missed commitment or a comment from someone close",
   "I watch for early signs such as sleep, focus and energy, and adjust",
   "I schedule recovery and rewards in advance, whatever my energy level",
   "I keep going until the goal is complete, then reward myself",
   "I rarely stop, and I am not sure what stopping would look like"
  ]
 }
];

/* Four patterns where progress tends to stall, per archetype. Included in every report. */
var STALL = {
 "catalyst": [
  {
   "title": "Speed narrows the information in the room",
   "paras": [
    "The Catalyst tends to decide before the group has finished contributing. Over time, people adjust. Updates get shorter, doubts go unspoken and half-formed ideas stay private. Research on psychological safety links a leader's reaction speed to how much others speak up.",
    "Decisions stay fast while the information behind them thins. The same pattern shows up at home, where partners and friends may find the Catalyst fully engaged in the task and less available for the conversation."
   ],
   "assumption": "pausing to listen costs momentum."
  },
  {
   "title": "Output holds while energy runs down",
   "paras": [
    "The Catalyst often sustains a high pace for long stretches with little deliberate recovery. Research on stress and recovery links this pattern to poorer sleep, reduced concentration and lower motivation.",
    "Results on paper stay strong. The energy behind them is drawn from reserves, and enjoyment of the work tends to fall first."
   ],
   "assumption": "rest has to be earned."
  },
  {
   "title": "Control protects results and limits growth",
   "paras": [
    "When progress slows, the Catalyst tends to take the work back. This protects the short-term result. It also routes decisions through one person, builds less capability in the team and moves the Catalyst's attention from direction to execution.",
    "The ceiling on what can be achieved becomes the Catalyst's own capacity."
   ],
   "assumption": "it is faster to do it myself."
  },
  {
   "title": "Each achievement resets the standard",
   "paras": [
    "Targets are met and replaced almost immediately. Psychologists call this hedonic adaptation, the tendency for satisfaction to return to baseline after a win. For the Catalyst, the next goal arrives before the last one has registered.",
    "Results accumulate while the sense that they connect to a larger purpose thins out."
   ],
   "assumption": "the next result will be the one that counts."
  }
 ],
 "maestro": [
  {
   "title": "Approval becomes a decision input",
   "paras": [
    "The Maestro reads the room quickly and responds to it. When that response guides the decision, the strongest reaction can outweigh the strongest argument. Research on impression management suggests that adjusting to an audience is effective, and that it can also pull choices towards what is welcomed rather than what is best.",
    "Over time, decisions made for the room can differ from the decisions the Maestro would make alone."
   ],
   "assumption": "if the room is with me, I am on the right track."
  },
  {
   "title": "Hard messages lose force",
   "paras": [
    "The Maestro often softens difficult feedback to protect the relationship. The message arrives with less clarity than intended. Studies of feedback show that vague or heavily cushioned messages are less likely to change behaviour.",
    "The issue stays in place, and the conversation that was avoided is usually harder when it finally happens."
   ],
   "assumption": "keeping the mood intact keeps the relationship intact."
  },
  {
   "title": "Energy at the start, gaps at the finish",
   "paras": [
    "The Maestro generates momentum at the launch of an idea. Follow-through relies on detailed, low-visibility work, which offers less of the energy the launch provided. Research on motivation links reduced engagement to tasks with little immediate feedback.",
    "Commitments made with enthusiasm can remain open, and the people relying on them notice."
   ],
   "assumption": "the energy will carry it through."
  },
  {
   "title": "Being liked and being known are different",
   "paras": [
    "The Maestro is well liked across a wide network. A wide network does not always bring depth. Research on social connection suggests that feeling known by a few people matters more to wellbeing than being liked by many.",
    "The Maestro may be warmly received in most rooms while few people see how they think under pressure."
   ],
   "assumption": "belonging depends on performing well in the room."
  }
 ],
 "sensei": [
  {
   "title": "Capacity is spent on other people's priorities",
   "paras": [
    "The Sensei agrees to requests quickly, particularly from people they are invested in. Each yes is reasonable alone. Together they fill the calendar before the Sensei's own priorities are scheduled. Research on role overload links sustained over-commitment to reduced performance and lower job satisfaction.",
    "Their own goals tend to move to the margins of the week."
   ],
   "assumption": "saying no puts the relationship at risk."
  },
  {
   "title": "Helping can limit others' growth",
   "paras": [
    "When the Sensei steps in early, the other person learns less from the difficulty. Studies on skill development show that working through a challenge builds capability more than being shown the solution.",
    "The Sensei becomes a necessary part of other people's work, which increases the demand on their time."
   ],
   "assumption": "stepping in shows commitment."
  },
  {
   "title": "Needs go unstated",
   "paras": [
    "The Sensei reads other people's needs closely and states their own less often. Others cannot respond to what they have not been told. Research on workplace relationships suggests that reciprocity, with both sides giving and receiving, sustains them over time.",
    "The balance shifts gradually, and the Sensei may find that much is given and little returned."
   ],
   "assumption": "if I ask, I become a burden."
  },
  {
   "title": "Own direction loses definition",
   "paras": [
    "A role built around others' success gives the Sensei steady purpose, though it can leave their own goals less defined. Goal-setting research finds that specific personal goals are a strong predictor of progress and satisfaction.",
    "When others no longer need the same help, the Sensei may find it harder to say what they want next."
   ],
   "assumption": "my value is in what I give."
  }
 ],
 "visionary": [
  {
   "title": "Open loops dilute delivery",
   "paras": [
    "The Visionary opens initiatives faster than they close. Research on cognitive load suggests that each unfinished commitment holds attention, which reduces focus on the next one.",
    "Teams see many starts and fewer finishes, and confidence in each new direction drops."
   ],
   "assumption": "the next idea is where the value is."
  },
  {
   "title": "Direction changes outpace the team",
   "paras": [
    "The Visionary sees a better path early, while the team is often still delivering the last one. Studies of organisational change link frequent shifts in direction to change fatigue and lower commitment.",
    "The cost of each pivot is carried by the people delivering the work."
   ],
   "assumption": "staying with a plan means missing a better one."
  },
  {
   "title": "Vision is clear, operating rhythm is not",
   "paras": [
    "The Visionary describes the destination with clarity. The weekly mechanics of owners, milestones and measures receive less attention. Research on goal pursuit finds that specific implementation plans substantially improve follow-through.",
    "Without them, the vision remains compelling and progress is difficult to see."
   ],
   "assumption": "good people will work out the details."
  },
  {
   "title": "Novelty sets a high bar for routine",
   "paras": [
    "The Visionary is energised by new problems and can find steady-state work flat. Research on novelty seeking links it to strong exploration and to difficulty sustaining effort once the learning curve levels out.",
    "The parts of a business that compound over time are often the repetitive ones, and they receive the least attention."
   ],
   "assumption": "if it no longer excites me, it no longer needs me."
  }
 ],
 "architect": [
  {
   "title": "Decisions wait for complete information",
   "paras": [
    "The Architect wants enough evidence to be confident. In most business settings complete information is not available. Decision research describes a point beyond which additional data adds little accuracy and costs time.",
    "Opportunities with a short window can close while the analysis continues."
   ],
   "assumption": "a delayed right decision beats a fast wrong one."
  },
  {
   "title": "Refinement replaces release",
   "paras": [
    "The Architect continues to improve work after it meets the standard that matters to others. Studies of perfectionism link high personal standards to slower delivery and greater strain, particularly when they apply to every task equally.",
    "Work is released later than it could be, and the feedback that would improve it arrives later too."
   ],
   "assumption": "if it can be improved, it is not ready."
  },
  {
   "title": "The human side is treated as secondary",
   "paras": [
    "The Architect gives analysis the greatest weight. Decisions also depend on how people interpret and respond to them. Research on change shows that adoption is shaped by how people feel about a decision as well as by the quality of its logic.",
    "A sound plan can stall because those affected were not brought along."
   ],
   "assumption": "if the logic holds, the rest will follow."
  },
  {
   "title": "Rigour becomes the goal",
   "paras": [
    "The Architect's standards protect quality. When the process becomes the aim, the outcome it was designed to serve can recede from view. Organisational research describes this as goal displacement.",
    "The system functions well, and the question of what it is for goes unasked."
   ],
   "assumption": "following the method is the same as achieving the result."
  }
 ],
 "grandmaster": [
  {
   "title": "Withheld reasoning limits trust",
   "paras": [
    "The Grandmaster shares information selectively, and timing is part of the strategy. Others notice the gaps. Research on trust finds that perceived openness about intent is a strong predictor of trust, alongside competence.",
    "People fill the gaps with their own assumptions, which are rarely favourable."
   ],
   "assumption": "showing my hand reduces my leverage."
  },
  {
   "title": "Reading others is not the same as being read",
   "paras": [
    "The Grandmaster is skilled at understanding other people's motives and positions, and shares less in return. Research on relationships links mutual disclosure to the depth of connection.",
    "The result can be influence without closeness."
   ],
   "assumption": "staying hard to read keeps me protected."
  },
  {
   "title": "Position becomes the objective",
   "paras": [
    "A strong position is a useful means. Research on goal pursuit shows that means can become ends when the original purpose is no longer examined.",
    "The Grandmaster may gain influence and be unsure what it is for."
   ],
   "assumption": "the right position will make the purpose clear."
  },
  {
   "title": "Long-term planning delays early signals",
   "paras": [
    "The Grandmaster holds concerns until the timing is right. By then the issue may have grown, and others may not have had the chance to contribute. Studies of speaking up show that early, low-stakes input prevents larger problems.",
    "Patience that is strategic to the Grandmaster can look like withholding to the team."
   ],
   "assumption": "the right moment will be obvious."
  }
 ],
 "anchor": [
  {
   "title": "Proven methods outlast their conditions",
   "paras": [
    "The Anchor trusts approaches with a track record. Conditions change, and the method can stay in place after it has stopped being the best option. Research on status quo bias shows people weight the current approach more heavily than equivalent alternatives.",
    "The cost of change is visible, and the cost of staying put is not."
   ],
   "assumption": "if it has worked before, it will work again."
  },
  {
   "title": "Contributions go unseen",
   "paras": [
    "The Anchor contributes reliably and speaks up when asked. Research on visibility in organisations suggests that recognised contributions are more likely to lead to opportunity than equally strong work that is not discussed.",
    "Others with similar output and more visibility are often consulted or promoted first."
   ],
   "assumption": "good work speaks for itself."
  },
  {
   "title": "Risk management narrows the field of options",
   "paras": [
    "The Anchor weighs the downside carefully. Studies of loss aversion suggest that people often weight losses at around twice the value of equivalent gains, so cautious individuals may pass on options with a favourable overall balance.",
    "Opportunities with manageable risk are passed over."
   ],
   "assumption": "avoiding a loss matters more than winning a gain."
  },
  {
   "title": "Duty crowds out preference",
   "paras": [
    "The Anchor reliably does what is expected. Over time, expectation can replace personal preference in decision-making. Research on self-determination links autonomy to sustained motivation and wellbeing.",
    "The Anchor may find it easier to say what they should do than what they want."
   ],
   "assumption": "what is expected of me comes before what I want."
  }
 ]
};

var PER_SECTION = 7;
var TOTAL = QUESTIONS.length;
var TOTAL_STEPS = TOTAL + CHOICES.length;

/* answers: array of 49 integers (1 to 5) */
function computeResults(answers){
  var sums = ARCHETYPES.map(function(){ return 0; });
  var counts = ARCHETYPES.map(function(){ return 0; });
  var secSums = SECTIONS.map(function(){ return 0; });
  QUESTIONS.forEach(function(q, i){
    var v = answers[i];
    sums[q[0]] += v; counts[q[0]] += 1;
    secSums[Math.floor(i / PER_SECTION)] += v;
  });
  var scores = ARCHETYPES.map(function(a, i){
    var min = counts[i], range = counts[i] * 4;
    return { key:a.key, name:a.name, index:i, sum:sums[i], pct:Math.round(((sums[i] - min) / range) * 100) };
  });
  var ranking = scores.slice().sort(function(x, y){
    return (y.sum - x.sum) || (x.index - y.index);
  });
  var n = ranking.length;
  var sectionMeans = secSums.map(function(s){ return Math.round((s / PER_SECTION) * 10) / 10; });
  return {
    scores: scores,
    ranking: ranking,
    primary: ranking[0],
    secondary: ranking[1],
    lowest: ranking[n - 1],
    nextLowest: ranking[n - 2],
    tieAtTop: ranking[0].sum === ranking[1].sum,
    tieAtBottom: ranking[n - 1].sum === ranking[n - 2].sum,
    sectionMeans: sectionMeans
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { ARCHETYPES:ARCHETYPES, SECTIONS:SECTIONS, SCALE:SCALE, QUESTIONS:QUESTIONS, CLOSING:CLOSING, STALL:STALL, CHOICES:CHOICES, computeResults:computeResults, PER_SECTION:PER_SECTION };
}
