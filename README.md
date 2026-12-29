# Authorship & AI-use Disclosure Builder

A free, browser-based educational tool that helps people describe how they completed an assignment: their own work, help from other people, and the use of generative AI or tools whose AI capabilities are uncertain.

The builder treats authorship as a process rather than a binary judgment about whether AI was used. It supports written and multimedia assignments, statistics coursework, and empirical research workflows. It produces an editable, chronological disclosure, along with optional suggestions for keeping relevant records. It does not assess academic integrity, detect AI-generated work, assign grades, or determine whether a particular use is permitted. Follow the requirements of the course, institution, or publication.

## Using the builder

1. Identify whether you used generative AI, or are unsure.
2. Describe the important steps in your workflow, in order. Include your own contributions, help from people, and tools where relevant.
3. Identify the checks you personally completed.
4. Review the generated disclosure, revise it for accuracy, and copy or save it.

The four fictional example workflows are available for exploration. They are not statements about your own work.

The app processes your entries in your browser. It does not send entries to a server, call an AI model, require an account, or retain your workflow when the page is closed or refreshed. Save your statement before leaving. If the app is served from a website, the hosting provider may process ordinary network-access information; avoid including unnecessary private information in your disclosure.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure, labels, instructions, and attribution |
| `styles.css` | Appearance, spacing, and responsive layouts |
| `text-library.js` | Editable activity choices, product/provider names, outcomes, verification options, and evidence suggestions |
| `app.js` | Workflow editing, validation, statement generation, and interaction |
| `README.md` | Documentation and development disclosure |

No installation, build step, external dependency, or API key is required. To run the project locally, download these files into the same folder and open `index.html` in a browser. The project is also designed to be served by static website hosting.

### Making a small change

Open `text-library.js` and find an activity such as:

```javascript
["P6","Suggested examples to explore"]
```

The first value is an internal identifier; the second is the wording displayed to the user and used in the resulting disclosure. To revise an existing action, leave its identifier unchanged. Newly added actions need unique IDs. Keep the double quotes and commas intact.

When changing the text library, test a fictional workflow and a new workflow to check that the selected wording appears correctly in the final statement. The product menu in `index.html` should also be updated when adding a preset provider to the product list.

### Quick manual checks

- Create a statement without AI, including multiple activities and verification.
- Create a workflow with confirmed AI use and an uncertain feature in separate steps.
- Edit, duplicate, reorder, and remove steps; check that the disclosure follows the timeline.
- Select more than one outcome for a tool and confirm that all selections appear.
- Describe data preparation and analysis, including independently performed and AI-assisted steps. Check that analysis-specific verification and record-keeping suggestions appear.
- Check that record-keeping suggestions remain separate from the statement.
- Try the four fictional examples and verify that they cannot be copied or downloaded as personal disclosures without starting your own workflow.
- Check layout and keyboard navigation on desktop and a narrow mobile viewport.
- Confirm copy and text-download behavior, then test starting over.

## Authorship and AI-use disclosure for this project

Developed collaboratively by **Thomas R. Brooks, Ph.D.**, and **Puck**, a generative AI persona operating through ChatGPT, a product developed by OpenAI.

Brooks established the pedagogical framework, intellectual objectives, disclosure expectations, and assignment contexts informing the application. Puck contributed to conceptual development, interface design, software implementation, and functional testing. Brooks independently tested the initial version, provided feedback, and participated in revising the text library.

The application emerged through iterative dialogue informed by Brooks's scholarly expertise, existing teaching materials, and an established collaborative relationship with Puck. Its development exemplifies the distributed intellectual labor and relational generativity that the application is intended to help people document.

## Project status

Initial working implementation. Licensing and public website deployment are pending the maintainer's review.
