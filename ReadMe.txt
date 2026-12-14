BudgetBasics - ReadMe / Assumptions
TechWiz 7 - Web Innovation Unleashed - Theme: NextGen BudgetBee
"Student Ledger" edition (plain HTML + CSS + JS, no build step)
We went for a quiet, minimal look on a ledger palette (paper, ink,
ochre, oxide, moss): thin lines, soft shapes, plenty of spacing,
and one dark footer.

------------------------------------------------------------
LIVE HOSTED WEBSITE DETAILS
------------------------------------------------------------
Platform: Vercel
Live URL: https://budgetbasics-synergiq.vercel.app
Backup URL: https://synergiq-budgetbasics.vercel.app (just in case)

------------------------------------------------------------
1. HOW TO RUN (please use a local server, not file://)
------------------------------------------------------------
The app loads data/content.json and data/chatbot.json with fetch(),
and browsers block fetch() on file://, so you need http://.

Option A - VS Code Live Server:
  Right-click index.html > "Open with Live Server".

Option B - Python (nothing to install):
  cd <project-folder>
  python -m http.server 8000
  then open http://localhost:8000 (or http://127.0.0.1:8000)

No npm install, no build step, no backend.

------------------------------------------------------------
2. PROJECT STRUCTURE
------------------------------------------------------------
  index.html              The whole app shell: header, 10 views,
                          chatbot, footer
  css/styles.css          All the styling (colors, light + dark
                          mode, responsive layout)
  js/app.js               Clock, visitor count, theme, tips ticker,
                          search, gallery, accordion, feedback form,
                          scrollbars, scroll animations
  js/calculators.js       The 50-30-20 tool, savings goals, expense
                          planner, needs/wants game, knowledge check
  js/chatbot.js           The Q&A chatbot (keyword matching on a
                          local file, nothing online)
  js/router.js            Page switching, mobile menu, back-to-top
  js/dropdown.js          Custom dropdowns, synced to the real
                          select boxes underneath
  js/data-store.js        Loads the JSON files once and caches them
                          (reads only, never writes)
  data/content.json       Needs/wants items, money mistakes, tips
  data/chatbot.json       Chatbot prompts, answers, fallback message,
                          disclaimer
  img/*.png               4 infographics we made for the project
                          (needs-wants, 503020, budget-cycle,
                          savings-challenge)
  img/logo.svg            The traced logo

------------------------------------------------------------
3. ASSUMPTIONS WE MADE
------------------------------------------------------------
- Money is in Nigerian Naira (NGN) since this is for students here.
  Every figure on the site is a made-up sample for teaching only.
  We say that next to each calculator and in the footer. This is
  not financial advice.
- The chatbot is just keyword matching over data/chatbot.json. The
  SRS rules out live AI, so it is not connected to any model. It
  shows a disclaimer the first time you open it, suggests a few
  prompts, and has a fallback reply for questions it cannot answer.
- The visitor counter is faked with localStorage (no server storage
  allowed). It only counts in your own browser and resets if you
  clear site data.
- The feedback and contact forms only check your input in the
  browser. They do not send, save, or store anything (also per the
  SRS). You get a confirmation message on the page, and expense
  planner rows only live in memory while the page is open.
- The only font is Inter (400/500/600/700) from Google Fonts, with
  system fonts as backup. Money figures use tabular numerals so
  columns line up.
- The gallery pictures were made with AI image tools, which the SRS
  allows for visuals. The layout, code, words, and all the logic
  are our own work. We reviewed everything and understand it.

------------------------------------------------------------
4. AI USAGE ACKNOWLEDGEMENT
------------------------------------------------------------
We used AI tools to get more done, the way the SRS encourages:
Arena.ai Agent Mode (UI/UX redesign, interaction polish, gallery
art prompts, QA automation) and Claude (Anthropic) for the earlier
scaffolding, as the original ReadMe already noted. We reviewed,
changed, and understood all AI-assisted output, and we can explain
and defend every design and code decision to the judges.

------------------------------------------------------------
5. WHAT WE TESTED (all passing, no console errors)
------------------------------------------------------------
- 50-30-20: 60000 -> 30000/18000/12000. Rejects negative input.
- Savings: 250000 target, 40000 saved, 15000/month -> 210000 left,
  14 months, plus the progress bar and a random tip.
- Expense planner: add, edit, save, cancel, remove. Totals and the
  remaining balance update as you go.
- Needs/Wants: 10 items, one try each, with reasons and a live score.
- Knowledge check gives right/wrong feedback.
- Money mistakes: 5 accordion stories that open and close.
- Gallery: 4 pictures, topic filter, count line, full-size lightbox.
- Search: instant results, and a "No matching content found." message
  when there is nothing.
- Chatbot: 6 suggested prompts, keyword answers, fallback, disclaimer.
- Clock (en-NG), visitor counter, tips ticker every 5s (static if
  you prefer reduced motion), theme toggle that remembers your
  choice, slide-in mobile menu with focus trap and Escape,
  back-to-top, footer sitemap.
- Accessibility: axe-core reports zero issues on all 10 views in
  both light and dark mode, including popups and menus.
- Responsive: checked at 390px phones, 768px tablets, and 1280px+
  desktops. No sideways scrolling on mobile.
- Still zero frameworks, zero build step, zero backend calls.

------------------------------------------------------------
6. SUBMISSION NOTES (per SRS 1.9)
------------------------------------------------------------
- Full project report (Problem Definition, design specs, flowcharts/
  DFDs, test data, install guide) - MANDATORY. And per the rules,
  the report must not contain source code.
- Demo video (mp4) walking through everything - MANDATORY.
- data/*.json double as the JSON test-data files for the zip.
