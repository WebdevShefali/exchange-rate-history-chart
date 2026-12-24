# Exchange Rate History Chart

A simple web application that lets you view historical exchange rates between different currencies using the [APILayer Exchange Rates API](https://apilayer.com/marketplace/exchangerates_data-api).

The chart displays historical exchange rate data and lets you compare currency pairs over a selected date range.

## Features

- View historical exchange rates between currencies.
- Select different currency pairs.
- Choose a date range for the chart.
- Display exchange rate data using Chart.js.
- Fetch historical data through the APILayer Exchange Rates API.
- Store fetched rates locally in a JSON file to avoid unnecessary API requests.

## Tech Stack

- Node.js
- Express.js
- JavaScript
- Chart.js
- APILayer Exchange Rates API

## Project Structure

```text
exchange-rate-history-chart/
├── public/
│   ├── index.html
│   └── chart.js
├── .env
├── .gitignore
├── package.json
├── rates.js
├── rates.json
├── server.js
└── README.md
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/WebdevShefali/exchange-rate-history-chart.git
cd exchange-rate-history-chart
```

### 2. Install dependencies

```bash
npm install
```

### 3. Get your API key

Sign up for an API key from [APILayer Exchange Rates API](https://apilayer.com/marketplace/exchangerates_data-api).

### 4. Add your environment variables

Create a `.env` file in the root directory:

```env
APILAYER_ACCESS_KEY=your_api_key
RATES_MODE=daily
```

Replace `your_api_key` with your actual API key.

**Note:** Keep your API key private. Do not upload your `.env` file to GitHub.

### 5. Start the application

```bash
node --env-file=.env server.js
```

Open this URL in your browser:

```text
http://localhost:3000
```

## How It Works

1. The application fetches historical exchange rate data from the APILayer API.
2. The Node.js backend processes and stores the fetched data locally.
3. The frontend uses Chart.js to display the exchange rate history.
4. You can select a currency pair and date range to view the chart.

## API Used

This project uses the [APILayer Exchange Rates API](https://apilayer.com/marketplace/exchangerates_data-api) to retrieve historical currency exchange rates.