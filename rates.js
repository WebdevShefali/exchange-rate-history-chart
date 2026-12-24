const fs = require('node:fs');

const BASE_URL = 'https://api.apilayer.net/exchangerate/';
const FILE = 'rates.json';
const DAY = 24 * 60 * 60 * 1000;

const SYMBOLS = ['USD', 'GBP'];

const store = fs.existsSync(FILE)
  ? JSON.parse(fs.readFileSync(FILE, 'utf8'))
  : {};

const fail = (code, message) =>
  Object.assign(new Error(message), { code });

async function callApi(path, params) {
  if (!process.env.APILAYER_ACCESS_KEY) {
    throw new Error('Missing APILAYER_ACCESS_KEY');
  }

  const query = new URLSearchParams({
    access_key: process.env.APILAYER_ACCESS_KEY,
    ...params
  });

  const res = await fetch(BASE_URL + path + '?' + query);

  if (res.status === 401) {
    throw fail(401, 'Check APILAYER_ACCESS_KEY');
  }

  const data = await res.json();

  if (!data.success) {
    throw fail(
      data.error?.code ?? res.status,
      data.error?.type ?? 'request_failed'
    );
  }

  return data;
}

function save(ratesByDate) {
  for (const [date, rates] of Object.entries(ratesByDate)) {
    store[date] = {
      ...store[date],
      ...rates
    };
  }

  fs.writeFileSync(FILE, JSON.stringify(store, null, 2));
}

function missingDates(dates, symbols) {
  return dates.filter(date =>
    symbols.some(symbol =>
      !store[date] || store[date][symbol] === undefined
    )
  );
}

const iso = ms => new Date(ms).toISOString().slice(0, 10);

function listDates(start, end, step) {
  const dates = [];

  for (
    let t = Date.parse(start);
    t <= Date.parse(end);
    t += step * DAY
  ) {
    dates.push(iso(t));
  }

  return dates;
}

async function loadTimeseries(start, end, symbols) {
  const last = Date.parse(end);

  for (
    let from = Date.parse(start);
    from <= last;
    from += 365 * DAY
  ) {
    const to = Math.min(from + 364 * DAY, last);

    const data = await callApi('timeseries', {
      start_date: iso(from),
      end_date: iso(to),
      symbols: symbols.join(',')
    });

    save(data.rates);
  }
}

async function loadByDate(dates, symbols) {
  for (const date of dates) {
    const data = await callApi(date, {
      symbols: symbols.join(',')
    });

    save({ [date]: data.rates });
  }
}

const eurRate = (date, code) =>
  code === 'EUR' ? 1 : store[date]?.[code];

function toSeries(from, to, dates) {
  const data = dates.map(date => {
    const a = eurRate(date, from);
    const b = eurRate(date, to);

    return a != null && b != null
      ? Number((b / a).toFixed(6))
      : null;
  });

  return {
    pair: from + '/' + to,
    labels: dates,
    data
  };
}

async function getSeries(from, to, start, end) {
  const useTimeseries =
    process.env.RATES_MODE === 'timeseries';

  const dates = listDates(
    start,
    end,
    useTimeseries ? 1 : 7
  );

  const gaps = missingDates(dates, SYMBOLS);

  if (gaps.length && useTimeseries) {
    await loadTimeseries(
      gaps[0],
      gaps[gaps.length - 1],
      SYMBOLS
    );
  }

  if (gaps.length && !useTimeseries) {
    await loadByDate(gaps, SYMBOLS);
  }

  return toSeries(from, to, dates);
}

module.exports = { getSeries };
