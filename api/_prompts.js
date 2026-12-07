/* Coach-only conversation prompts used in the emailed report. Never shown to the participant. */
module.exports = {
  arch: {
    catalyst: ["When did a fast decision last cost you something you only noticed later?", "What does recovery look like in a normal week, and when did you last protect it?", "Which decision are you still holding that someone on your team could own?", "After your last big win, how long was it before the next target replaced it?"],
    maestro: ["Where have you softened a message until it no longer said what you meant?", "Which decision would you make differently if nobody's approval were involved?", "What did you launch recently that has lost momentum since?", "Who hears the unfiltered version of what you think?"],
    sensei: ["What have you agreed to this month that you would decline if you could?", "Whose problem are you solving that they could solve themselves?", "What do you need right now that you have not yet asked anyone for?", "If nobody needed your help for a month, what would you work on?"],
    visionary: ["How many projects are open right now, and which three would you finish first?", "When did a change of direction last reset a team that was gaining pace?", "Where does your follow-through lag behind your ideas?", "Which idea has waited longest for a first concrete step?"],
    architect: ["Which decision are you holding while you wait for more information?", "What did you keep refining past the point where it needed to ship?", "How do you account for the human side in your plans, and where does it get left out?", "What would 80 percent certainty be enough to act on this quarter?"],
    grandmaster: ["Who knows your full reasoning, and who only gets the conclusion?", "Where has holding your position become the goal itself?", "Which relationship would improve if you disclosed more than you do now?", "What does keeping every option open cost you?"],
    anchor: ["Which method are you still using that was built for conditions that have changed?", "What do you deliver reliably that nobody has recognised?", "Where have you put duty ahead of what you actually prefer?", "What change are you resisting, and what would it take to test it on a small scale?"]
  },
  stressor: [
    "Which three commitments account for most of your workload, and who chose them?",
    "Whose standard are you trying to meet, and where did it come from?",
    "What is the decision, and what would you need to believe to make it this week?",
    "What has gone unsaid in that relationship, and what would saying it change?",
    "When did your direction last feel clear, and what was different then?"
  ],
  area: {
    pro: "Professional pressure often has a personal cost. Ask where it follows them home.",
    mix: "With stress split across both areas, ask which one they would fix first and what that would free up in the other.",
    personal: "Personal strain often shapes performance at work. Ask how it shows up on the job."
  },
  long: "This has been in place for years. Explore what has kept it there and what it has made normal.",
  tried: { 1: "They have pushed through it. Explore what that has cost and how long it can last.", 5: "They have deferred it. Explore what the deferral protects." },
  trust: [
    "How do you decide when softening helps the other person and when it protects you?",
    "Where is your line between kindness and untruth, and who decides?",
    "Which small commitment slips most often, and what does that signal to others?",
    "Where do you deliver to a lower standard or later date than you promised, and what drives that?",
    "When did you last tell someone early that you would miss a commitment, and how did it land?",
    "When did you last override your own judgment, and what happened?",
    "How quickly do you trust new people, and what has that taught you?",
    "What would your team say you are most and least reliable for?",
    "In your last hard conversation, what were you feeling, and when did you notice it?",
    "Which people get the version of you that shows up when your mood is low?"
  ],
  trustShort: ["Softening a message", "Small untruths", "Small commitments", "Meeting the standard and date", "Warning before a miss", "Trusting my own judgment", "Trusting new people", "Others trust me to deliver", "Naming feelings in the moment", "Mood and how I treat people"]
};
