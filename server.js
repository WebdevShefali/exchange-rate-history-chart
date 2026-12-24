const express = require('express');
const { getSeries } = require('./rates');

const PAIRS = ['EUR/USD', 'EUR/GBP', 'GBP/USD'];

const RANGES = {
  '2024-h1': ['2024-01-01', '2024-06-30'],
  '2024': ['2024-01-01', '2024-12-31'],
  '2023-2024': ['2023-01-02', '2024-12-31']
};

const app = express();

app.use(express.static('public'));

app.get('/api/history', async (req, res) => {
  const { pair, range } = req.query;

  if (
    !PAIRS.includes(pair) ||
    !Object.hasOwn(RANGES, range)
  ) {
    return res.status(400).json({
      message: 'Unknown pair or range'
    });
  }

  try {
    const [from, to] = pair.split('/');

    const series = await getSeries(
      from,
      to,
      ...RANGES[range]
    );

    res.json(series);
  } catch (err) {
    console.error(err.code, err.message);

    res.status(502).json({
      message: 'Rates are not available right now'
    });
  }
});

app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});
