# Sanjay P — Portfolio (`My Career as an Agent Pipeline`)

A zero-build static portfolio built with **HTML, CSS, and vanilla JavaScript**, designed for direct hosting on **GitHub Pages**.

All portfolio data lives in [`data.js`](./data.js). Every section (`Hero`, `About`, `Experience`, `Projects`, `Skills`, `Education`, and `Contact`) is rendered dynamically by [`app.js`](./app.js), and total experience is calculated automatically from job `start` and `end` dates.

---

## Project Structure

- `index.html` — Semantic page shell, SEO / Open Graph meta tags, `<noscript>` fallback, and Google Fonts (`Fraunces`, `IBM Plex Sans`, `IBM Plex Mono`).
- `styles.css` — Editorial asymmetric layout, warm cream/ink/vermilion/forest palette, connected pipeline rail, responsive breakpoints, and `prefers-reduced-motion` support.
- `data.js` — Single source of truth (`window.PORTFOLIO_DATA`) for all portfolio content.
- `app.js` — Dynamic DOM renderer, automatic experience duration calculator, hero RAG flow stepper, and scroll-linked pipeline node activation.
- `setup.bat` — Windows check script that verifies core files, checks for `resume.pdf`, and detects Python/Node for local serving.
- `run.bat` — Windows launcher that starts a local HTTP server (default port `8080`) and opens the portfolio in your browser.
- `resume.pdf` — Add your resume PDF in the root directory so the Hero **Download Resume** button links to `./resume.pdf`.

---

## How to Add a New Experience

You only need to add one object to the `experience.items` array in `data.js` — no HTML or CSS changes are required.

- Use `"YYYY-MM"` for `start` and `end`.
- Set `end: null` if it is your current role (renders as **Present** and is included automatically in the total experience calculation).

### Example

Open `data.js` and add a new object at the top of `experience.items`:

```js
experience: {
  nodeCode: "02_EXECUTION",
  title: "Experience",
  items: [
    {
      company: "Acme AI Labs",
      role: "Agentic AI Engineer",
      start: "2027-01",
      end: null, // null automatically displays "Present" and updates total experience
      stack: ["Python", "LangGraph", "pgvector", "Docker"],
      highlights: [
        "Designed multi-agent orchestration pipelines with deterministic state recovery.",
        "Optimized hybrid vector and keyword retrieval latency."
      ]
    },
    // Existing experience entries follow...
  ]
}
```

### Adding a New Project

Similarly, append an object to `projects.items` in `data.js`:

```js
{
  title: "Project Title",
  tags: ["Tool1", "Tool2"],
  problem: "Concise problem statement.",
  approach: "What you built and how.",
  result: "Measured outcome."
}
```

---

## Local Preview & GitHub Pages Deployment

### Preview locally

On Windows, run `setup.bat` to verify files and local server support, then double-click `run.bat` (or pass a custom port, e.g. `run.bat 3000`).

Or start a server manually:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.

### Deploy to GitHub Pages

1. Push all files (including your `resume.pdf`) to your GitHub repository.
2. Go to **Settings -> Pages**.
3. Under **Build and deployment**, select **Deploy from a branch** (`main` / `/root`).
4. All asset paths (`./styles.css`, `./data.js`, `./app.js`, `./resume.pdf`) are relative, so it works out of the box on both root user sites and project subpaths.
