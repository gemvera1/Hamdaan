# Grade 3 Math Explorer

Unzip, then open index.html in a browser. No build step.

- css/styles.css: design
- js/questions.js: chapters and question generators
- js/questions-more.js: chapters 7 to 13
- js/pad.js: writing pad
- js/app.js: screens, scoring, saved stats
- assets/: icon

## Curriculum renewal (January 2027)
The original repository curriculum (13 chapters, 40 named skill IDs) is the coverage baseline. The prior learning dashboard discussion reinforced preserving all those skills and progressing through mastery rather than visible grade labels. No separate original Mathematics textbook/SLO document was located in the available records; these are original teaching examples, not a claimed page-by-page textbook transcription.

Each skill now has a concept, two worked examples and a three-stage Build / Practise / Apply generator. Prior generator IDs, local storage key, reporting logic, session duration and mastery model are retained. The challenge levels use the existing batch-attempt counter; already-mastered skills, mixed practice and rank adventures use practice/application items. Warmup remains the easiest tier. All sessions can continue after the 20-minute qualifying point.

Grade 3 exercises include regrouping, borrowing, number patterns crossing boundaries, multistep number and rupee problems, decisions with remainders, mixed units, visual bar graphs and fractions, elapsed time across hours, geometric reasoning, coordinate movement, area and perimeter, and inverse problems. Worked reasons appear after answering, with concept lessons accessible through Learn. Existing Hint, writing pad, companion, celebration, progress, navigation and themes remain.

Run the reproducible randomized independent answer-key audit from this directory:
    node grade3-test.cjs
It solves 18,000 generated prompts independently (150 per skill/tier), verifies unique choice keys and answer formats, and verifies that legacy data and the 20-minute qualification behavior remain intact. It is a software check, not an expert certification of official curriculum attainment.
