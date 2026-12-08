/* Legacy Ascend archetype diagnostic: shared engine.
   Loaded by diagnostic.html in the browser and required by api/diagnostic.js on the server,
   so the questions, scoring and stall patterns have one source of truth. */
/*
  Seven archetypes. 56 archetype statements in 7 sections of 8 (every archetype appears 8 times: 7 straight, 1 reverse scored),
  plus 10 Trust and integrity statements (reported separately, not part of the archetype score),
  9 multiple choice questions (4 reflections, 5 pressure points) and 2 closing statements. All statements use a 1 to 9 scale.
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
  { title:"Belonging and purpose", intro:"How connected you feel to your work, your people and what you are building." },
  { title:"Trust and integrity", intro:"How you handle honesty, reliability and trust, in yourself and with others. These statements are not scored. They open a conversation, and candid answers are the useful ones." },
  { title:"Your current pressure points", intro:"Five short questions about what is placing the most strain on you right now. Choose the option closest to your situation." }
];

var SCALE_MAX = 9;
var SCALE_ENDS = ["Strongly disagree","Strongly agree"];
function scaleLabel(v){ return v + " of " + SCALE_MAX; }

/* [archetype index, statement, reworded statement]
   0 catalyst, 1 maestro, 2 sensei, 3 visionary, 4 architect, 5 grandmaster, 6 anchor */
var BASE = [
  /* Section 1: How you decide */
  [0,"I would rather make the call now and correct it later than wait for certainty.",
     "I decide first and refine afterwards, because waiting for certainty costs more than a correction."],
  [3,"I back the option that most of my peers would call too ambitious.",
     "I tend to choose the ambitious path that colleagues regard as over-reaching."],
  [6,"I trust a method that has worked repeatedly over a new approach that might work better.",
     "I rely on approaches with a proven record before I try something untested that may be better."],
  [2,"Before I look at the numbers, I ask what a decision will mean for the people affected.",
     "When I make a decision, I consider its effect on people first and the figures second."],
  [5,"Before any significant move, I map who holds influence and when the moment is right.",
     "I work out who has influence and what the right timing is before I make a significant move."],
  [1,"I take an idea to the room before I commit, and the room's energy shapes my decision.",
     "I test ideas with the people around me before I commit, and their reaction guides my choice."],
  [4,"I do not commit to a major decision until I have seen the evidence behind it.",
     "I need to see the supporting evidence before I commit to anything significant."],
  /* Section 2: How you communicate and connect */
  [1,"I feel a room shift and adjust my energy so that I bring it with me.",
     "I sense the mood in a room and change my energy to take people with me."],
  [4,"I explain my reasoning in sequence so that others can test every step.",
     "I walk through my logic in order so that anyone can check each step."],
  [0,"I say the hard thing plainly, even when it will cost me goodwill in the moment.",
     "I speak plainly on difficult matters, even if it costs me goodwill at that moment."],
  [3,"I describe a future so vividly that other people want to build it with me.",
     "I can paint a future so clearly that others want to help create it."],
  [6,"I contribute when asked, and I am more comfortable steadying a discussion than leading it.",
     "I speak when invited, and I am more at ease steadying a conversation than leading it."],
  [2,"People bring me what they would not bring to others, and I make time for it.",
     "People confide in me what they would not tell others, and I give that time."],
  [5,"I decide deliberately what to share and when, and I rarely show my full hand.",
     "I am deliberate about what I disclose and when, and I seldom reveal everything."],
  /* Section 3: How you perform under pressure */
  [2,"Under pressure, I absorb extra load so that my people are protected.",
     "When stakes rise, I carry additional load so the people around me are shielded."],
  [5,"Under pressure, I step back, observe, and wait for the right moment to move.",
     "When stakes rise, I step back, observe, and wait for the right moment to act."],
  [1,"When a meeting turns tense, I use humour or warmth to lift the mood.",
     "When a meeting becomes tense, I lift the mood with humour or warmth."],
  [4,"Under pressure, I slow down and re-verify the detail before anything leaves my hands.",
     "When stakes rise, I slow down and recheck the detail before anything goes out."],
  [0,"Under pressure, I take control and raise the pace.",
     "When stakes rise, I take charge and quicken the pace."],
  [3,"Under pressure, my mind opens to a different path or a fresh option.",
     "When stakes rise, my thinking opens to a different route or a new option."],
  [6,"Under pressure, I return to routine and the process I trust.",
     "When stakes rise, I go back to the routine and the process I rely on."],
  /* Section 4: Where your patterns started */
  [3,"I was the one with the ideas growing up, and being seen as original still matters to me.",
     "I was the person with the ideas growing up, and being seen as original still matters to me."],
  [6,"I learned early that being reliable was how I earned trust, and I hold myself to that standard now.",
     "Early in life I learned that reliability earned trust, and I hold that standard today."],
  [2,"I learned early that looking after others was how I earned my place, and I still do it first.",
     "Early in life I learned that caring for others earned me a place, and I still put it first."],
  [5,"I learned early that reading a situation before entering it protects me, and I still do.",
     "Early in life I learned that reading a situation before stepping in protected me, and I still do."],
  [1,"I learned early that being liked opens doors, and I still monitor how I land.",
     "Early in life I learned that being liked opened doors, and I still watch how I come across."],
  [4,"I learned early that being right mattered more than being quick, and I still check twice.",
     "Early in life I learned that accuracy counted for more than speed, and I still check twice."],
  [0,"I learned early that results earn respect, and I still measure myself by them.",
     "Early in life I learned that results earned respect, and I still judge myself by them."],
  /* Section 5: Where you get stuck */
  [4,"I hold decisions or releases back while I wait for more information or a better result.",
     "I delay a decision or a release until I have more information or a better result."],
  [0,"I find it hard to hand over control, even when I know the team would do it well.",
     "Even when the team would do it well, I find it hard to let go of control."],
  [3,"I keep several initiatives open at once and struggle to bring them to a close.",
     "I have several initiatives running together and find it difficult to complete them."],
  [6,"I stay with a way of working longer than I should after conditions have changed.",
     "After conditions have changed, I stay with my usual way of working for too long."],
  [2,"I say yes to people when my own capacity is already full.",
     "I agree to requests even when I am already at capacity."],
  [5,"I find it hard to show my full thinking, even to people I trust.",
     "I find it hard to reveal my whole line of thinking, even to people I trust."],
  [1,"I soften a hard message until it no longer makes its point.",
     "I cushion a hard message until it loses its point."],
  /* Section 6: How you perform at your best */
  [5,"I enjoy aligning the right people, resources and timing so that a move lands.",
     "I like lining up the right people, resources and timing so that a move succeeds."],
  [1,"Presenting, persuading and leading a group gives me energy rather than costing me it.",
     "Presenting, persuading and leading a group give me energy and do not drain it."],
  [4,"A well-designed system running exactly as intended gives me deep satisfaction.",
     "I take deep satisfaction when a well-designed system runs exactly as intended."],
  [0,"I do my best work with a clear, measurable target and room to move fast.",
     "I work best with a clear, measurable target and the freedom to move quickly."],
  [3,"I do my best work when I am building something that does not yet exist.",
     "I work best when I am building something that does not yet exist."],
  [6,"I do my best work in a stable environment where expectations are clear.",
     "I work best in a stable setting where I know what is expected of me."],
  [2,"Watching someone I have developed outgrow what I taught them is my greatest satisfaction.",
     "My greatest satisfaction is seeing someone I developed go beyond what I taught them."],
  /* Section 7: What aligns you */
  [6,"I feel most aligned when I am a dependable part of something that lasts.",
     "I feel most aligned when I am a reliable part of something that endures."],
  [2,"I feel most aligned when my work changes things for individual people.",
     "I feel most aligned when my work makes a difference to individual people."],
  [5,"I feel most aligned when I am positioned to shape outcomes that matter.",
     "I feel most aligned when I am placed to shape outcomes that matter."],
  [1,"I feel most aligned when people respond to my work with visible energy.",
     "I feel most aligned when people respond to my work with visible energy."],
  [4,"I feel most aligned when my work withstands scrutiny and endures.",
     "I feel most aligned when my work stands up to scrutiny and lasts."],
  [0,"I feel most aligned when I am achieving something I can measure.",
     "I feel most aligned when I am achieving something measurable."],
  [3,"I feel most aligned when my work is moving towards something bigger than today's tasks.",
     "I feel most aligned when my work is heading towards something larger than the daily list."]
];

/* One reverse scored statement per section, one per archetype. Agreeing lowers that archetype's score.
   [archetype index, statement, reworded statement] */
var EXTRA = [
  [0,"I hold off on a decision until I am confident I have looked at it from every angle.",
     "I wait to decide until I have examined it from all sides."],
  [1,"I prefer to say things the same way whoever I am speaking to.",
     "I keep my message and manner consistent whatever the audience."],
  [2,"Under pressure, my own priorities come ahead of the needs of the people around me.",
     "When the stakes rise, I look after my own agenda before other people's."],
  [3,"Early on, I learned to stay with what was familiar rather than imagine alternatives.",
     "From early in life, I was encouraged to stick with the known option instead of exploring new ones."],
  [4,"I rarely hold up a decision while I wait for more information.",
     "I seldom pause a decision to gather further data."],
  [5,"I perform best when I am open about my reasoning and my intentions.",
     "I do my best work when I make my thinking and aims plain to others."],
  [6,"I feel most energised when my routines and responsibilities are changing.",
     "I get the most energy from periods when my regular commitments are shifting."]
];

/* Ten Trust and integrity statements. Not part of the archetype score. [null, statement, reworded, theme] */
var TRUST = [
  [-1,"I will soften a message to protect someone's feelings, even when that makes it less precise.",
      "I am willing to blunt a message to spare someone's feelings, even if accuracy suffers.","honesty"],
  [-1,"In some situations, a small untruth is the right call to protect another person.",
      "There are times when a minor untruth is the better choice for someone else's sake.","honesty"],
  [-1,"I follow through on small commitments as reliably as I do on large ones.",
      "I keep my minor commitments with the same discipline as my major ones.","reliability"],
  [-1,"I meet my commitments to the standard I promised, and by the date I promised.",
      "I deliver what I commit to, at the quality and on the timeline I agreed.","reliability"],
  [-1,"When I cannot meet a commitment, I tell the other person before the deadline rather than after it.",
      "If I am going to miss a commitment, I say so in advance, not once the date has passed.","reliability"],
  [-1,"I trust my own judgment when the stakes are high and the answer is unclear.",
      "I back my own judgment on important decisions, even without a clear answer.","selftrust"],
  [-1,"I extend trust to new colleagues before they have proven themselves.",
      "I give new people my trust up front, ahead of any track record.","trusting"],
  [-1,"People who work closely with me would say I do what I say I will do.",
      "Those who work most closely with me would say I deliver on what I promise.","trusted"],
  [-1,"In a difficult conversation, I can name what I am feeling while I am still in it.",
      "During a hard conversation, I can identify my own emotions as they happen.","eq"],
  [-1,"I notice when my mood is shaping the way I treat the people around me.",
      "I am aware of when my emotional state is affecting how I deal with others.","eq"]
];

/* Final ordered statement list: for each archetype section, the 7 base statements then that section's reverse item,
   then the 8 Trust statements. Tuple: [archetype index (-1 for trust), text, reworded, reverse scored (true or false), theme] */
var QUESTIONS = [];
(function(){
  for (var s = 0; s < 7; s++) {
    for (var k = 0; k < 7; k++) { var b = BASE[s * 7 + k]; QUESTIONS.push([b[0], b[1], b[2], false, ""]); }
    var e = EXTRA[s]; QUESTIONS.push([e[0], e[1], e[2], true, ""]);
  }
  TRUST.forEach(function(t){ QUESTIONS.push([-1, t[1], t[2], false, t[3]]); });
})();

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
  "afterSection": 0,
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
  "afterSection": 2,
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
  "afterSection": 3,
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
  "afterSection": 5,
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
 ,{
  "key": "painarea",
  "section": 8,
  "label": "Your current pressure points",
  "text": "Where does your greatest source of stress sit right now?",
  "alt": "Thinking about what is placing the most strain on you at the moment, which area of life is it mainly in?",
  "options": [
   "Almost entirely in my professional life",
   "Mostly professional, with some spill into my personal life",
   "An even mix of professional and personal",
   "Mostly personal, with some spill into my work",
   "Almost entirely in my personal life"
  ]
 }
 ,{
  "key": "stressor",
  "section": 8,
  "label": "Your current pressure points",
  "text": "Which of these creates the most strain for you at the moment?",
  "alt": "Of the following, which one is currently weighing on you most?",
  "options": [
   "Workload and pace",
   "Pressure to deliver results or to prove myself",
   "A decision or change I have been putting off",
   "A difficult relationship, at work or at home",
   "Uncertainty about my direction or purpose"
  ]
 }
 ,{
  "key": "duration",
  "section": 8,
  "label": "Your current pressure points",
  "text": "How long has this been your main source of strain?",
  "alt": "For how long has this been the thing weighing on you most?",
  "options": [
   "Less than three months",
   "Three to twelve months",
   "One to three years",
   "More than three years",
   "In some form, for as long as I can remember"
  ]
 }
 ,{
  "key": "cost",
  "section": 8,
  "label": "Your current pressure points",
  "text": "Where is it costing you the most?",
  "alt": "In which area of your life is this having the biggest effect?",
  "options": [
   "My energy and health",
   "My performance and results",
   "My key relationships",
   "My confidence and self-belief",
   "My time for what matters to me"
  ]
 }
 ,{
  "key": "tried",
  "section": 8,
  "label": "Your current pressure points",
  "text": "What have you tried so far?",
  "alt": "Up to now, what has been your main way of dealing with it?",
  "options": [
   "Pushed through it",
   "Planned or reorganised around it",
   "Talked it through with someone I trust",
   "Sought professional support or a structured programme",
   "Avoided or deferred dealing with it"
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

var PER_SECTION = 8;
var ARCH_SECTIONS = 7;
var TRUST_SECTION = 7;
var PRESSURE_SECTION = 8;
var TOTAL = QUESTIONS.length;
/* section of statement i: the first 7 sections hold 8 each, the Trust and integrity section holds the rest */
function sectionOf(i){ return Math.min(TRUST_SECTION, Math.floor(i / PER_SECTION)); }
var TOTAL_STEPS = TOTAL + CHOICES.length;

/* Ordered steps the participant moves through. t: "intro" (s), "q" (i), "c" (key) or "closing". */
function buildFlow(){
  var flow = [];
  for (var s = 0; s <= TRUST_SECTION; s++) {
    flow.push({ t:"intro", s:s });
    for (var i = 0; i < TOTAL; i++) if (sectionOf(i) === s) flow.push({ t:"q", i:i });
    CHOICES.forEach(function(c){ if (c.afterSection === s) flow.push({ t:"c", key:c.key }); });
  }
  flow.push({ t:"intro", s:PRESSURE_SECTION });
  CHOICES.forEach(function(c){ if (c.section === PRESSURE_SECTION) flow.push({ t:"c", key:c.key }); });
  flow.push({ t:"closing" });
  return flow;
}

/* value of a statement for archetype scoring, 1 to 9, reversed where flagged */
function adj(q, v){ return q[3] ? (SCALE_MAX + 1 - v) : v; }

/* answers: array of 64 integers (1 to 9). Only the 56 archetype statements are scored for archetype.
   Trust statements are returned as a separate list and never feed the archetype percentages. */
function computeResults(answers){
  var sums = ARCHETYPES.map(function(){ return 0; });
  var counts = ARCHETYPES.map(function(){ return 0; });
  var secSums = [0,0,0,0,0,0,0];
  QUESTIONS.forEach(function(q, i){
    if (q[0] < 0) return;
    var v = adj(q, answers[i]);
    sums[q[0]] += v; counts[q[0]] += 1;
    secSums[sectionOf(i)] += v;
  });
  /* raw: 0 to 100 from the answers. pct: relative strength within the person's own profile (a logistic stretch around their
     own average), so a profile with real differences reads as clearly as it is, and a flat profile stays flat. */
  var raws = ARCHETYPES.map(function(a, i){ return ((sums[i] - counts[i]) / (counts[i] * (SCALE_MAX - 1))) * 100; });
  var mean = raws.reduce(function(x, y){ return x + y; }, 0) / raws.length;
  var sd = Math.sqrt(raws.reduce(function(x, y){ return x + (y - mean) * (y - mean); }, 0) / raws.length);
  var spread = Math.max(sd, 9);
  var scores = ARCHETYPES.map(function(a, i){
    var rel = 100 / (1 + Math.exp(-2 * ((raws[i] - mean) / spread)));
    return { key:a.key, name:a.name, index:i, sum:sums[i], raw:Math.round(raws[i]), pct:Math.max(3, Math.min(97, Math.round(rel))) };
  });
  /* Ties are rare on a 9 point scale. When they happen, the order is rotated by a value taken from the answers themselves
     so that no archetype is favoured by its position in the list. */
  var rot = answers.reduce(function(x, y){ return x + y; }, 0) % ARCHETYPES.length;
  var ranking = scores.slice().sort(function(x, y){
    return (y.sum - x.sum) || (((x.index + rot) % ARCHETYPES.length) - ((y.index + rot) % ARCHETYPES.length));
  });
  var n = ranking.length;
  var sectionMeans = secSums.map(function(s){ return Math.round((s / PER_SECTION) * 10) / 10; });
  var trust = [];
  QUESTIONS.forEach(function(q, i){ if (q[0] < 0) trust.push({ i:i, text:q[1], theme:q[4], v:answers[i] }); });
  return {
    scores: scores,
    ranking: ranking,
    primary: ranking[0],
    secondary: ranking[1],
    lowest: ranking[n - 1],
    nextLowest: ranking[n - 2],
    tieAtTop: ranking[0].sum === ranking[1].sum,
    tieAtBottom: ranking[n - 1].sum === ranking[n - 2].sum,
    sectionMeans: sectionMeans,
    trust: trust
  };
}

/* The 193 United Nations member states, spelled as the UN lists them. */
var COUNTRIES = ["Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia (Plurinational State of)", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei Darussalam", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica", "Côte d'Ivoire", "Croatia", "Cuba", "Cyprus", "Czechia", "Democratic People's Republic of Korea", "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana", "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran (Islamic Republic of)", "Iraq", "Ireland", "Israel", "Italy", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan", "Lao People's Democratic Republic", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia (Federated States of)", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands (Kingdom of the)", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Republic of Korea", "Republic of Moldova", "Romania", "Russian Federation", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syrian Arab Republic", "Tajikistan", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Türkiye", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom of Great Britain and Northern Ireland", "United Republic of Tanzania", "United States of America", "Uruguay", "Uzbekistan", "Vanuatu", "Venezuela (Bolivarian Republic of)", "Viet Nam", "Yemen", "Zambia", "Zimbabwe"];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { COUNTRIES:COUNTRIES, ARCHETYPES:ARCHETYPES, SECTIONS:SECTIONS, SCALE_MAX:SCALE_MAX, SCALE_ENDS:SCALE_ENDS, scaleLabel:scaleLabel, QUESTIONS:QUESTIONS, CLOSING:CLOSING, STALL:STALL, CHOICES:CHOICES, buildFlow:buildFlow, sectionOf:sectionOf, computeResults:computeResults, PER_SECTION:PER_SECTION, TOTAL:TOTAL, TOTAL_STEPS:TOTAL_STEPS };
}
