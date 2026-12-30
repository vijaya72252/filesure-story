# FileSure – A Company's Story

## Project Overview

FileSure is a company filing analysis dashboard that presents a fictional company's filing history, financial performance, and data quality information in an interactive and easy-to-understand format.

The project demonstrates how company filing records can be transformed into meaningful insights through data validation, financial visualization, and an interactive timeline.

## Company Used

**Aarohan Precision Components Private Limited**

- Industry: Precision Manufacturing
- Headquarters: Pune, Maharashtra, India
- Incorporation Date: 15 March 2019
- Currency: INR
- Financial Unit: Crores

*Note: All company and filing information used in this project is fictional and created for demonstration purposes.*

## Features

### 1. Overview Dashboard
- Displays important company metrics.
- Shows latest revenue and profit information.
- Provides a summary of filing records and data issues.

### 2. Company Story
- Interactive company timeline.
- Displays important business milestones.
- Shows the company's growth and financial journey.

### 3. Financials
- Displays annual revenue and profit/loss information.
- Visualizes financial performance across financial years.

### 4. Data Quality
- Identifies duplicate filing records.
- Detects missing information.
- Highlights financial warnings.
- Provides issue categories and filtering.

### 5. Filing Explorer
- Displays company filing records.
- Supports search and status filtering.
- Identifies duplicate filing IDs.
- Shows filing details.
- Highlights expected filings that were not found.

## Technology Stack

- React
- Vite
- JavaScript
- CSS
- JSON
- Lucide React

## Project Structure

```text
filesure-story/
├── public/
├── src/
│   ├── data/
│   │   └── companyFilings.json
│   ├── pages/
│   │   ├── CompanyStory.jsx
│   │   ├── CompanyStory.css
│   │   ├── Financials.jsx
│   │   ├── Financials.css
│   │   ├── DataQuality.jsx
│   │   ├── DataQuality.css
│   │   ├── Filings.jsx
│   │   └── Filings.css
│   ├── utils/
│   │   └── validation.js
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js
- npm
- Visual Studio Code

### Steps

1. Clone the repository:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

2. Navigate to the project folder:

```bash
cd filesure-story
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed in the terminal.

## Data Quality Checks

The application uses fictional company filing records to demonstrate checks for:

- Duplicate filing IDs.
- Missing filing information.
- Invalid filing dates.
- Unverified records.
- Financial data warnings.
- Missing expected filings.

## Purpose

This project demonstrates frontend development, structured JSON data handling, data validation, financial data presentation, and interactive dashboard development using React.

## Disclaimer

This is an educational demonstration project. The company and filing records are synthetic and are not official government records.
