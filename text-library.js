"use strict";

// ================================================================
// TEXT LIBRARY — EDIT THE WORDING HERE
// Each activity has a short ID, a group heading and action choices.
// Each choice has a stable ID and plain-language text.
// Keep the IDs unchanged when editing wording; add a new ID for a new action.
// ================================================================
const PRODUCTS = {
  "ChatGPT":"OpenAI", "Gemini":"Google", "Claude":"Anthropic",
  "Microsoft Copilot":"Microsoft", "Grammarly":"Grammarly",
  "Adobe Firefly":"Adobe", "Perplexity":"Perplexity"
};
const ACTIVITY_LIBRARY = [
  {id:"plan", title:"Planning", actions:[
    ["P1","Suggested possible topics"],["P2","Chose a topic"],["P3","Suggested questions to explore"],
    ["P4","Narrowed the topic"],["P5","Chose a question to answer"],["P6","Suggested examples to explore"],
    ["P7","Chose an example"],["P8","Planned the structure of the work"]
  ], evidence:[
    "An early list of possible topics or questions.",
    "Planning notes, sketches, or an outline."
  ]},
  {id:"find", title:"Finding sources", actions:[
    ["F1","Suggested words to search for"],["F2","Searched a website or database"],
    ["F3","Found possible sources"],["F4","Found a full copy of a source"],["F5","Selected sources to use"],
    ["F6","Saved sources for later use"],["F7","Organized sources"]
  ], evidence:[
    "Examples of search terms, saved searches, or a list of candidate sources.",
    "Notes about why you selected a source."
  ]},
  {id:"understand", title:"Understanding sources", actions:[
    ["R1","Read a source"],["R2","Took notes on a source"],["R3","Identified the main idea of a source"],
    ["R4","Summarized a source"],["R5","Explained an unfamiliar term"],["R6","Explained a research method"],
    ["R7","Explained a research finding"],["R8","Identified useful information in a source"]
  ], evidence:[
    "Reading notes, marked-up articles, or annotations.",
    "Notes about a finding or idea that helped you understand the source."
  ]},
  {id:"ideas", title:"Developing ideas", actions:[
    ["A1","Suggested an explanation"],["A2","Developed an explanation"],["A3","Suggested a different explanation"],
    ["A4","Compared research findings"],["A5","Identified weaknesses in the research"],
    ["A6","Identified what the research could not tell us"],["A7","Connected research to a real-world example"],
    ["A8","Developed the main argument"],["A9","Chose which ideas to include"],["A10","Challenged an existing idea"]
  ], evidence:[
    "Notes comparing explanations or connecting ideas to evidence.",
    "An early argument or a note about why you changed your mind."
  ]},
  {id:"data", title:"Preparing and analyzing data", actions:[
    ["T1","Collected data"],["T2","Entered data"],["T3","Transcribed recordings"],
    ["T4","Organized data"],["T5","Identified errors in the data"],["T6","Corrected errors in the data"],
    ["T7","Decided how to handle missing data"],["T8","Excluded cases from the data"],
    ["T9","Coded responses"],["T10","Created new variables"],["T11","Calculated scores"],
    ["T12","Generated simulated data"],["T13","Chose an analysis method"],
    ["T14","Wrote code to prepare data"],["T15","Wrote code to analyze data"],
    ["T16","Calculated descriptive statistics"],["T17","Performed calculations"],
    ["T18","Ran a statistical analysis"],["T19","Checked the assumptions of an analysis"],
    ["T20","Identified themes in the data"],["T21","Interpreted analysis results"],
    ["T22","Created a table of results"],["T23","Created a graph of results"]
  ], evidence:[
    "A data-cleaning log, codebook, or analysis script documenting your work. Do not share confidential data.",
    "A record of calculations or analysis output, with private or identifying information removed.",
    "Notes about analytical choices, including why data were excluded or how missing data were handled."
  ]},
  {id:"draft", title:"Creating drafts", actions:[
    ["D1","Created an outline"],["D2","Wrote a first draft"],["D3","Wrote part of a draft"],
    ["D4","Wrote a script"],["D5","Planned a visual layout"],["D6","Planned a series of scenes"],
    ["D7","Created a list of references"]
  ], evidence:[
    "An early draft, script, storyboard, or sample layout.",
    "A photo of handwritten planning or drafting notes."
  ]},
  {id:"revise", title:"Revising and editing", actions:[
    ["E1","Fixed spelling mistakes"],["E2","Fixed punctuation"],["E3","Fixed grammar"],
    ["E4","Suggested clearer wording"],["E5","Reworded sentences"],["E6","Changed the order of ideas"],
    ["E7","Added new material"],["E8","Removed unnecessary material"],["E9","Shortened the work"],
    ["E10","Changed the tone of the work"],["E11","Translated material into another language"],
    ["E12","Rewrote the entire draft"],["E13","Formatted citations"],["E14","Formatted references"]
  ], evidence:[
    "Earlier and later versions of a draft, or tracked changes.",
    "A short example of a change you accepted, changed, or rejected."
  ]},
  {id:"media", title:"Creating media", actions:[
    ["M1","Selected an existing image"],["M2","Created an image"],["M3","Edited an image"],
    ["M4","Created a chart"],["M5","Designed a graphic"],["M6","Recorded audio"],
    ["M7","Generated audio"],["M8","Edited audio"],["M9","Recorded video"],
    ["M10","Generated video"],["M11","Edited video"],["M12","Arranged media into a final product"]
  ], evidence:[
    "An early image, original recording, or alternate design.",
    "A script, storyboard, editing timeline, or media project file."
  ]},
  {id:"check", title:"Giving feedback and checking work", actions:[
    ["C1","Gave feedback on the work"],["C2","Suggested changes"],["C3","Identified a problem in the work"],
    ["C4","Checked a claim for accuracy"],["C5","Checked whether a source exists"],
    ["C6","Checked information about a source"],["C7","Checked whether a source supports a claim"],
    ["C8","Checked the citations"],["C9","Checked the references"],["C10","Reviewed the assignment instructions"],
    ["C11","Compared the work with the grading criteria"]
  ], evidence:[
    "Feedback, comments, or a note about how you responded to them.",
    "A note about a claim, source, or reference you checked."
  ]},
  {id:"other", title:"Other work", actions:[["O1","Did something else"]],
    evidence:["Any relevant record of the other work you described."]}
];
const OUTCOME_LIBRARY = [
  ["U1","Kept generated material without changing it","I kept some generated material without changing it."],
  ["U2","Changed generated material before using it","I changed some generated material before using it."],
  ["U3","Used an idea from the output","I used an idea from the output."],
  ["U4","Discarded generated material","I discarded generated material."],
  ["U5","Received help without adding generated material to the assignment","I received help without adding generated material to the assignment."],
  ["U6","Could not tell exactly which generated material I kept","I could not tell exactly which generated material I kept."]
];
const VERIFICATION_LIBRARY = [
  ["V1","Checked facts against the original sources"],
  ["V2","Checked whether the sources exist"],
  ["V3","Checked whether the sources support my claims"],
  ["V4","Checked the details of my references"],
  ["V5","Checked my in-text citations"],
  ["V6","Considered other possible explanations"],
  ["V7","Considered what the evidence could not tell me"],
  ["V8","Checked the accuracy of generated material"],
  ["V9","Identified generated media as such when needed"],
  ["V10","Checked my work against the assignment instructions"],
  ["V11","Checked the data for errors"],
  ["V12","Checked that the analysis method fit the data"],
  ["V13","Checked my calculations"],
  ["V14","Checked my analysis code"],
  ["V15","Checked reported results against the analysis output"]
];
// ================================================================
// END TEXT LIBRARY
// ================================================================
