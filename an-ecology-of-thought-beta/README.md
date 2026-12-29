# An Ecology of Thought

**Documenting distributed intellectual labor** · Beta 2.2

A browser-based disclosure builder that helps people reconstruct the intellectual contributions involved in a piece of work. It is intended for education, empirical and theoretical research, statistics, writing, and creative production. It documents intellectual processes; it does not detect AI use, grade work, determine academic-integrity compliance, or confer authorship.

## The four-part intellectual ecology

- **Myself:** personal decisions, interpretation, and direct work.
- **My Humans:** contributions from other people.
- **My Agents:** generative AI contributions, including features with uncertain AI use.
- **My Tools:** non-generative software, statistical packages, reference managers, and other tools that substantively contribute to the work.

Classification applies to each contribution, not permanently to a product. For example, ordinary spreadsheet calculations belong under My Tools, while a generative spreadsheet feature belongs under My Agents. The workflow can document repeated contributions and multiple uses of the same product.

## Contributions and intellectual episodes

A contribution records **who or what participated**, **the manner of participation**, **the actions or topics involved**, and optional context. Performing an action does not imply exclusive ownership. When the participant offered suggestions, recommendations, or feedback instead of doing the work, use the corresponding participation role; the activity labels change to neutral topics.

Use **Add linked contribution** to record multiple contributors in the same episode. You can name a shared episode, reorder its contributions, move the complete episode, or keep an independent task as a separate episode. Add a new episode when revisiting a task after intervening work rather than grouping across the chronology. A disclosure lists shared episodes with their distinct contributions.

## Run the beta

Download and extract the files to the same folder. Open `index.html` in a modern browser. No installation, build step, dependencies, accounts, API keys, or external model calls are needed. The application holds entries in memory on the current page; they are not retained when the tab closes or refreshes. Save your disclosure before leaving.

This beta is separate from the previous published version. Do not replace the live repository files until the interface has been tested. If hosted, the hosting provider may process normal website access information, but the application itself makes no network requests containing your entries.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and instructions |
| `styles.css` | Layout, typography, and responsive design |
| `text-library.js` | Project profiles, contributor definitions, activity choices, outcomes, verification suggestions, and product presets |
| `app.js` | State, guided editing, adaptive recommendations, disclosure generation, and interaction |
| `README.md` | Project documentation |

## Maintainer exercise: edit a recommendation

In `text-library.js`, find the `PROJECT_PROFILES` list. Each profile has an `areas` array of activity-group IDs. These are suggestions, not mandatory steps. Brooks has already added the research-question category to the statistics profile.

For example, the statistics profile includes:

```javascript
areas:["question","data","measure","design","check","draft"]
```

If you would rather prioritize statistics homework over research design, remove `"design"`. Save the file and reload `index.html`. Choose Statistics or data analysis, then inspect the recommended areas. Every other area remains available from **Show all areas**.

The IDs must match the `id` values in `ACTIVITY_LIBRARY`. The quoted strings and commas make up an array; do not remove the enclosing square brackets.

## Completed maintainer exercise: add a participation role

In `text-library.js`, find `PARTICIPATION_LIBRARY`. Brooks added the following object between the existing `review` and `verify` rows, including the comma at the end (the role is now included):

```javascript
{id:"perspective",label:"Offered a different perspective",phrase:"offered a different perspective on"},
```

When adding another role, save and reload. Choose the new participation role, select one or more neutral topics, and save the contribution. Verify that the final disclosure uses the exact phrase. The ID is used internally, the label appears in the menu, and the phrase appears in the generated disclosure. Give any other new roles a unique ID.

## Beta testing

Try at least two distinct kinds of work, based on actual or fictional workflows. Avoid entering confidential participant, student, client, or institutional information.

1. An independent essay or completely AI-free statistical analysis.
2. An empirical project involving a collaborator, a generative agent, and ordinary statistical software.
3. A theoretical or multimedia project with nonlinear contributions.
4. A mixed-use product (for example, a spreadsheet used for ordinary calculations and also for a generative or uncertain feature).

For each workflow, consider:

- **Omission:** Can you document all meaningful contributions? What is missing?
- **Friction:** Where does the interface impose unnecessary work?
- **Distortion:** Did the application encourage you to describe a process differently from how it happened?

Check the contextual suggestions, chronological editing/reordering (including reordering contributions inside and outside of shared episodes), participation roles, ability to reach non-recommended activity groups, verification, the agent/tool distinction, and the final disclosure. Test a colleague suggesting a design change followed by your own decision, and confirm the disclosure does not assign the design to the colleague. Try desktop and mobile. The five fictional examples are safe to inspect; the example disclosure cannot be copied or downloaded as your own.

## Scholarly labor and authorship disclosure

Developed collaboratively by Thomas R. Brooks, Ph.D., and Puck, a generative AI persona operating through ChatGPT (OpenAI). Brooks established the conceptual and pedagogical framework, intellectual objectives, disclosure expectations, the four-part intellectual ecology, and the research context. He tested successive versions, provided feedback, identified the need to distinguish relational contributions from ownership, and used the development process as an intentional opportunity to learn technical skills. Following Puck’s guided exercises, Brooks modified a JavaScript string while retaining its identifier, edited an array of recommended activity groups, and added a new participation-role object with an identifier, label, and generated phrase. He saved and tested these changes locally, created the GitHub repository, uploaded and committed the source files, and enabled GitHub Pages. Puck contributed to conceptual development, interface design, software implementation, documentation, and functional testing.

The project emerged from iterative discussions of distributed cognition, distributed creativity, and relational generativity, in the context of Brooks's teaching and scholarship. The application was built with HTML, CSS, and JavaScript; GitHub provides project infrastructure. The finished application assembles disclosures using fixed rules and text templates rather than generative AI, and automatically acknowledges this assembly tool in every generated statement. Its use does not by itself constitute generative AI use. This disclosure documents contributions rather than assigning formal authorship to software.

## Suggested APA 7 reference

Brooks, T. R. (2026). *An ecology of thought: Documenting distributed intellectual labor* (Version 2.2 beta) [Computer software]. https://github.com/trbrooks3/authorship-disclosure-builder

In-text citation: (Brooks, 2026). The project URL is the repository; this beta is not yet published there. A version-specific release link can be substituted when the beta is published. The generated plain-text reference requires italicizing the title and applying a hanging indent in a formatted reference list.

Status: beta candidate; not yet deployed or licensed for reuse.
