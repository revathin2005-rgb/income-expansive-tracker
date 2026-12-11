# MoneyMate – Income & Expense Tracker

A responsive, browser-based personal finance tracker built with **HTML5, CSS3 and vanilla JavaScript (ES6+)**.

## Features

- Add income and expense transactions with description, amount, type, category and date.
- Live total income, total expenses and balance calculations.
- Edit and delete transactions.
- Form validation for required fields and positive amounts.
- Transactions persist using browser `localStorage`.
- Search by description/category and filter by transaction type.
- Empty state when no transactions match.
- Responsive layout for mobile, tablet and desktop.
- Dark/light theme toggle (saved in localStorage).
- Expense category breakdown using CSS progress bars.
- Export transactions as CSV.

## Project files

- `index.html` – semantic page structure and accessible form labels.
- `style.css` – layout, colours, focus/hover states and responsive media queries.
- `script.js` – transaction logic, validation, DOM updates and localStorage.

## Run locally

1. Download or clone this repository.
2. Open the project folder in VS Code.
3. Open `index.html` in a browser (or use the Live Server extension).
4. Add a few sample transactions and refresh the page to test persistence.

## Deploy with GitHub Pages

1. Create a GitHub repository named `income-expense-tracker`.
2. Upload `index.html`, `style.css` and `script.js` to the repository root.
3. Open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the live link.

## Suggested Git commit sequence

```bash
git init
git add index.html style.css script.js README.md
git commit -m "Create tracker page structure"
git add style.css
git commit -m "Add responsive dashboard styling"
git add script.js
git commit -m "Implement transaction tracking and validation"
git add README.md
git commit -m "Document setup and project features"
```

## AI assistance disclosure

AI assistance was used for project planning, code drafting, debugging guidance and explanations. The student should review, test and understand every submitted line, and should be prepared to explain the HTML structure, CSS layout, JavaScript functions, validation and localStorage logic during the viva.

## Important note

Transactions are stored only in the current browser's localStorage on the current device. Clearing browser site data or using another browser/device will not transfer the transactions.
