"use strict";

// Citation details for this release. Update the version when publishing a new release.
const APP_INFO = {
  name:"An Ecology of Thought", title:"An ecology of thought: Documenting distributed intellectual labor",
  author:"Brooks, T. R.", citation:"Brooks, 2026", year:2026, version:"2.2 beta",
  url:"https://github.com/trbrooks3/authorship-disclosure-builder"
};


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
// Project profiles determine which activity groups appear first.
// Edit a profile's areas array to change its recommendations.
// The group IDs must match the IDs in ACTIVITY_LIBRARY below.
const TOOL_PRODUCTS = {
  "SPSS":"IBM", "JASP":"JASP Team", "R":"R Core Team", "jamovi":"jamovi project",
  "Zotero":"Corporation for Digital Scholarship", "Microsoft Excel":"Microsoft",
  "Qualtrics":"Qualtrics", "NVivo":"Lumivero", "Python":"Python Software Foundation"
};
const PROJECT_PROFILES = [
  {id:"empirical", label:"Empirical research", description:"A study, experiment, survey, or empirical article", areas:["question","measure","design","data","draft","find","understand"]},
  {id:"theory", label:"Theoretical research or literature review", description:"Developing an argument, framework, or synthesis", areas:["question","find","understand","ideas","draft","revise"]},
  {id:"statistics", label:"Statistics or data analysis", description:"Working with data, calculations, code, or results", areas:["question","data","measure","design","check","draft"]},
  {id:"writing", label:"Written assignment or essay", description:"Academic or professional writing", areas:["plan","find","understand","ideas","draft","revise"]},
  {id:"media", label:"Creative or multimedia work", description:"Images, audio, video, design, or other creative work", areas:["plan","ideas","draft","media","revise"]},
  {id:"other", label:"Other intellectual work", description:"A different project or a workflow that does not fit one category", areas:["plan","other","check"]}
];
const CONTRIBUTORS = [
  {id:"human",label:"Myself",description:"My own decisions and contributions",initial:"M"},
  {id:"other",label:"My Humans",description:"Help or contributions from other people",initial:"H"},
  {id:"ai",label:"My Agents",description:"Generative AI or a feature whose AI use is uncertain",initial:"A"},
  {id:"tool",label:"My Tools",description:"Non-generative software, analysis programs, or instruments",initial:"T"}
];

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
  {id:"question", title:"Research questions and hypotheses", actions:[
    ["Q1","Identified a research problem"],["Q2","Identified a gap in existing research"],
    ["Q3","Suggested a research question"],["Q4","Refined a research question"],
    ["Q5","Selected a research question"],["Q6","Suggested a hypothesis"],
    ["Q7","Formulated a hypothesis"],["Q8","Revised a hypothesis"],
    ["Q9","Stated a prediction"],["Q10","Identified an exploratory question"]
  ], evidence:[
    "An early set of research questions or hypotheses.",
    "Notes about how a question evolved or why you chose a prediction."
  ]},
  {id:"measure", title:"Defining and measuring concepts", actions:[
    ["L1","Defined a concept"],["L2","Identified variables"],
    ["L3","Decided how to measure a concept"],["L4","Selected an existing measure"],
    ["L5","Adapted an existing measure"],["L6","Developed a new measure"],
    ["L7","Wrote survey items"],["L8","Wrote interview questions"],
    ["L9","Selected response options"],["L10","Developed coding categories"],
    ["L11","Developed an experimental manipulation"],["L12","Planned how to calculate scores"]
  ], evidence:[
    "Construct definitions, instrument drafts, or notes on selecting measures.",
    "A coding scheme, stimulus materials, or scoring instructions. Avoid sharing confidential or restricted materials."
  ]},
  {id:"design", title:"Designing a study", actions:[
    ["S1","Selected a research design"],["S2","Identified the study population"],
    ["S3","Selected a sampling method"],["S4","Planned recruitment"],
    ["S5","Determined sample size"],["S6","Established inclusion criteria"],
    ["S7","Established exclusion criteria"],["S8","Designed comparison conditions"],
    ["S9","Planned assignment to conditions"],["S10","Designed study procedures"],
    ["S11","Planned data collection"],["S12","Developed an analysis plan"],
    ["S13","Identified potential sources of bias"],["S14","Planned how to reduce bias"],
    ["S15","Prepared ethics review materials"],["S16","Planned how to protect participant data"]
  ], evidence:[
    "A study protocol, preregistration, recruitment plan, or sample-size calculation.",
    "Notes about methodological decisions or revisions. Keep confidential or identifying information private."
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
    ["C8","Checked the citations"],["C9","Checked the references"],["C10","Reviewed the requirements for the work"],
    ["C11","Compared the work with the evaluation criteria"]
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
  ["U5","Received help without adding generated material to the work","I received help without adding generated material to the work."],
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
  ["V10","Checked my work against the required guidelines"],
  ["V11","Checked the data for errors"],
  ["V12","Checked that the analysis method fit the data"],
  ["V13","Checked my calculations"],
  ["V14","Checked my analysis code"],
  ["V15","Checked reported results against the analysis output"],
  ["V16","Checked that the measure fit the concept"],
  ["V17","Checked that the design fit the research question"],
  ["V18","Checked reported procedures against what was done"],
  ["V19","Checked reported hypotheses against their original formulation"]
];
// ================================================================
// END TEXT LIBRARY
// ================================================================

const VERIFICATION_AREAS = {
  plan:["V10"], find:["V1","V2","V3","V4","V5"], understand:["V1","V3","V6","V7"],
  ideas:["V1","V3","V6","V7"], question:["V19"], measure:["V16"], design:["V17","V18"],
  data:["V11","V12","V13","V14","V15"], draft:["V4","V5","V10"], revise:["V5","V10"],
  media:["V9","V10"], check:["V10"], other:["V10"]
};

// PARTICIPATION LIBRARY — the manner of contribution is separate from its topic.
// "direct" retains the original action verbs. Other roles use the neutral topic list below.
// To revise the displayed name or generated wording, edit a row without changing its ID.
const PARTICIPATION_LIBRARY = [
  {id:"direct",label:"Did the selected actions",phrase:null},
  {id:"initiate",label:"Initiated work",phrase:"initiated work on"},
  {id:"suggest",label:"Suggested ideas",phrase:"suggested ideas about"},
  {id:"recommend",label:"Made recommendations",phrase:"made recommendations about"},
  {id:"explain",label:"Explained something",phrase:"provided explanations about"},
  {id:"challenge",label:"Challenged assumptions",phrase:"challenged assumptions about"},
  {id:"feedback",label:"Provided feedback",phrase:"provided feedback on"},
  {id:"collaborate",label:"Worked collaboratively",phrase:"worked collaboratively on"},
  {id:"decide",label:"Made decisions",phrase:"made decisions about"},
  {id:"implement",label:"Implemented decisions",phrase:"implemented decisions about"},
  {id:"revise",label:"Revised work",phrase:"made revisions related to"},
  {id:"review",label:"Reviewed work",phrase:"reviewed"},
  {id:"perspective",label:"Offered a different perspective",phrase:"offered a different perspective on"},
  {id:"verify",label:"Verified work",phrase:"checked"}
];
// Neutral topics allow a suggestion or review to be described without implying the person did the work.
const ACTION_TOPICS = {
  P1:"possible topics",P2:"topic selection",P3:"questions to explore",P4:"the scope of the topic",P5:"the question to answer",P6:"possible examples",P7:"example selection",P8:"the structure of the work",
  F1:"search terms",F2:"website or database searches",F3:"possible sources",F4:"finding full copies of sources",F5:"source selection",F6:"saving sources",F7:"source organization",
  R1:"reading a source",R2:"notes on a source",R3:"the main idea of a source",R4:"a source summary",R5:"an unfamiliar term",R6:"a research method",R7:"a research finding",R8:"useful information in a source",
  A1:"a possible explanation",A2:"explanation development",A3:"alternative explanations",A4:"comparisons between research findings",A5:"weaknesses in the research",A6:"the limits of the research",A7:"connections between research and real-world examples",A8:"the main argument",A9:"which ideas to include",A10:"an existing idea",
  Q1:"the research problem",Q2:"gaps in existing research",Q3:"possible research questions",Q4:"research question refinement",Q5:"research question selection",Q6:"possible hypotheses",Q7:"hypothesis formulation",Q8:"hypothesis revision",Q9:"predictions",Q10:"exploratory questions",
  L1:"concept definitions",L2:"variable identification",L3:"how to measure a concept",L4:"measure selection",L5:"measure adaptation",L6:"new measure development",L7:"survey items",L8:"interview questions",L9:"response options",L10:"coding categories",L11:"the experimental manipulation",L12:"the scoring plan",
  S1:"the research design",S2:"the study population",S3:"the sampling method",S4:"recruitment plans",S5:"sample size",S6:"inclusion criteria",S7:"exclusion criteria",S8:"comparison conditions",S9:"assignment to conditions",S10:"study procedures",S11:"data collection plans",S12:"the analysis plan",S13:"possible sources of bias",S14:"ways to reduce bias",S15:"ethics review materials",S16:"participant data protection",
  T1:"data collection",T2:"data entry",T3:"recording transcription",T4:"data organization",T5:"potential data errors",T6:"data corrections",T7:"the treatment of missing data",T8:"case exclusions",T9:"response coding",T10:"new variables",T11:"score calculations",T12:"simulated data",T13:"the analysis method",T14:"data preparation code",T15:"data analysis code",T16:"descriptive statistics",T17:"calculations",T18:"statistical analysis",T19:"analysis assumptions",T20:"themes in the data",T21:"interpretation of results",T22:"results tables",T23:"results graphs",
  D1:"the outline",D2:"the first draft",D3:"part of the draft",D4:"the script",D5:"the visual layout",D6:"scene planning",D7:"the reference list",
  E1:"spelling",E2:"punctuation",E3:"grammar",E4:"clarity of wording",E5:"sentence wording",E6:"the order of ideas",E7:"additional material",E8:"removal of unnecessary material",E9:"length of the work",E10:"the tone of the work",E11:"translation",E12:"the rewritten draft",E13:"citation formatting",E14:"reference formatting",
  M1:"selection of an existing image",M2:"image creation",M3:"image editing",M4:"chart creation",M5:"graphic design",M6:"audio recording",M7:"audio generation",M8:"audio editing",M9:"video recording",M10:"video generation",M11:"video editing",M12:"assembly of the media",
  C1:"the work",C2:"possible changes",C3:"problems in the work",C4:"the accuracy of a claim",C5:"whether a source exists",C6:"source information",C7:"whether a source supports a claim",C8:"citations",C9:"references",C10:"the requirements for the work",C11:"the evaluation criteria",O1:"other work"
};
