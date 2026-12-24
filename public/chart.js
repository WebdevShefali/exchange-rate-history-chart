const el = id => document.getElementById(id);

let chart;

async function draw() {
  const query = new URLSearchParams({
    pair: el('pair').value,
    range: el('range').value
  });

  el('msg').textContent = 'Loading chart...';

  try {
    const res = await fetch('/api/history?' + query);
    const series = await res.json();

    if (!res.ok) {
      throw new Error(series.message);
    }

    el('msg').textContent = '';

    const [from, to] = series.pair.split('/');

    if (chart) chart.destroy();

    chart = new Chart(el('chart'), {
      type: 'line',

      data: {
        labels: series.labels,

        datasets: [{
          label: series.pair + ' end-of-day rate',
          data: series.data,
          pointRadius: 0,
          borderWidth: 2
        }]
      },

      options: {
        responsive: true,

        scales: {
          x: {
            ticks: {
              maxTicksLimit: 12
            }
          },

          y: {
            title: {
              display: true,
              text: to + ' per 1 ' + from
            }
          }
        }
      }
    });

  } catch (error) {
    el('msg').textContent = error.message;
    console.error(error);
  }
}

el('pair').addEventListener('change', draw);
el('range').addEventListener('change', draw);

draw();
