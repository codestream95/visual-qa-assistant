# Visual QA Assistant - Implementation Walkthrough

I have successfully built the Visual QA Assistant based on the approved implementation plan. The application is a full-stack system consisting of a powerful Python backend and a beautiful, modern React frontend.

## What Was Built

### 1. The FastAPI Backend (`/backend`)
- Uses **Playwright** to navigate to URLs, disable animations via injected CSS, wait for network idle to ensure live data is loaded, and take a full-page 1440x900 screenshot.
- Uses **Pillow & OpenCV** to normalize images of slightly different sizes.
- Uses **Pixelmatch** to perform a high-precision pixel-by-pixel diff, creating a `diff_highlight.png` with a red overlay.
- Uses OpenCV contour mapping on the diff mask to intelligently identify clusters of mismatches. It categorizes them based on their bounding box dimensions (e.g., Typography vs Layout shifts) and creates an `annotated_issues.png` highlighting these zones.

### 2. The React Frontend (`/frontend`)
- A visually stunning UI featuring a dark glassmorphism aesthetic built purely with **Vanilla CSS** (`index.css`).
- **Interactive Forms:** Allows mixing and matching inputs. You can compare a Reference URL against a Candidate Uploaded File, or two URLs, etc.
- **Results Dashboard:** Automatically calculates percentage differences and severity. It includes an interactive tab gallery to switch between the Side-by-Side view, the Pixelmatch Diff Highlight, and the Bounding-Box Annotated Issues.

## How to Run It Locally

> [!NOTE]
> Since this application requires both Python and Node.js environments, you need to run two separate servers simultaneously.

### 1. Start the Backend Server
Open a terminal and run the following commands:
```bash
cd /Users/zaman/Documents/visual-qa-assistant/backend
source venv/bin/activate
uvicorn main:app --reload
```
*The API will start at `http://localhost:8000`*

### 2. Start the Frontend Server
Open a second terminal and run:
```bash
cd /Users/zaman/Documents/visual-qa-assistant/frontend
npm run dev
```
*The UI will be available at `http://localhost:5173` (or whatever port Vite assigns).*

## Next Steps
- Open the Vite local server link in your browser.
- Try passing two URLs (for example, the live production version of a site vs your local dev environment).
- The system will process them, ignore animations, calculate the diff score, and present you with the three required images and a detailed JSON-style issue report right on the screen!
