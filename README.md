# Weather Dashboard

A React weather app showing today's forecast and 2 years of historical data.
Built with Vite + Tailwind, using open-meteo APIs for weather and air quality.

## Tech Stack

- React + Vite
- Tailwind CSS
- Chart.js + chartjs-plugin-zoom + hammerjs
- Open-Meteo APIs (weather + air quality)

## Run Locally

```bash
npm install
npm run dev
```

For production build:

```bash
npm run build
npm run preview
```

## Project Structure

```text
src/
  components/
    charts/
      ChartCanvas.jsx
      ZoomChartCard.jsx
      ZoomControls.jsx
    common/
      LoadingSpinner.jsx
      SectionTitle.jsx
  pages/
    DailyView.jsx
    HistoricalView.jsx
  services/
    weatherApi.js
  utils/
    chartOptions.js
    weatherUtils.js
  App.jsx
  main.jsx
  index.css
```

## Features

- Daily weather view with hourly breakdowns
- Historical trends for up to 2 years
- Air quality and pollutant tracking
- Interactive zoom/pan on all charts
- Geolocation-based defaults
- Celsius/Fahrenheit toggle
