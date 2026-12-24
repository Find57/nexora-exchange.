const markets = {
  crypto: {
    title: "Cryptocurrency",
    items: [
      ["Bitcoin", "BTC", "BTCUSDT"],
      ["Ethereum", "ETH", "ETHUSDT"],
      ["BNB", "BNB", "BNBUSDT"],
      ["Solana", "SOL", "SOLUSDT"],
      ["XRP", "XRP", "XRPUSDT"],
      ["Dogecoin", "DOGE", "DOGEUSDT"],
      ["Cardano", "ADA", "ADAUSDT"],
      ["Chainlink", "LINK", "LINKUSDT"],
      ["Avalanche", "AVAX", "AVAXUSDT"],
      ["Litecoin", "LTC", "LTCUSDT"]
    ]
  },
  metals: {
    title: "Gold & Silver",
    items: [
      ["Gold", "XAU/USD"],
      ["Silver", "XAG/USD"],
      ["Platinum", "XPT/USD"]
    ]
  },
  energy: {
    title: "Oil & Energy",
    items: [
      ["WTI Crude Oil", "WTI"],
      ["Brent Crude Oil", "BRENT"],
      ["Natural Gas", "NG"]
    ]
  },
  stocks: {
    title: "Global Stocks",
    items: [
      ["Tesla", "TSLA"],
      ["Apple", "AAPL"],
      ["NVIDIA", "NVDA"],
      ["Microsoft", "MSFT"],
      ["Amazon", "AMZN"],
      ["Alphabet", "GOOGL"],
      ["Meta", "META"],
      ["Netflix", "NFLX"],
      ["AMD", "AMD"]
    ]
  },
  forex: {
    title: "Forex",
    items: [
      ["EUR / USD", "EURUSD"],
      ["GBP / USD", "GBPUSD"],
      ["USD / JPY", "USDJPY"]
    ]
  },
  indices: {
    title: "Market Indices",
    items: [
      ["S&P 500", "SPX"],
      ["NASDAQ 100", "NDX"],
      ["Dow Jones", "DJI"]
    ]
  }
};

const marketList = document.getElementById("marketList");
const marketTitle = document.getElementById("marketTitle");
const feedStatus = document.getElementById("feedStatus");

function showMarket(type) {
  const market = markets[type];
  marketTitle.textContent = market.title;

  document.querySelectorAll("[data-market]").forEach(button => {
    button.classList.toggle("active", button.dataset.market === type);
  });

  marketList.innerHTML = market.items.map(item => `
    <div class="market-row">
      <div>
        <div class="coin-name">${item[0]}</div>
        <div class="coin-symbol">${item[1]}</div>
      </div>
      <div class="coin-price" id="price-${item[1].replace(/[^a-zA-Z0-9]/g, "")}">
        Awaiting verified data
      </div>
    </div>
  `).join("");

  if (type === "crypto") {
    loadCryptoPrices();
  } else {
    feedStatus.textContent = "Data feed not connected";
  }
}

async function loadCryptoPrices() {
  feedStatus.textContent = "Updating crypto prices...";

  try {
    const response = await fetch(
      "https://data-api.binance.vision/api/v3/ticker/price"
    );

    if (!response.ok) throw new Error("Market feed unavailable");

    const data = await response.json();

    markets.crypto.items.forEach(item => {
      const ticker = data.find(coin => coin.symbol === item[2]);
      const element = document.getElementById(
        "price-" + item[1]
      );

      if (ticker && element) {
        element.textContent =
          "$" + Number(ticker.price).toLocaleString("en-US", {
            maximumFractionDigits: 6
          });
      }
    });

    feedStatus.textContent =
      "Crypto prices connected · Updated " +
      new Date().toLocaleTimeString();
  } catch (error) {
    feedStatus.textContent = "Crypto feed unavailable";
  }
}

document.querySelectorAll("[data-market]").forEach(button => {
  button.addEventListener("click", () => {
    showMarket(button.dataset.market);
  });
});

showMarket("crypto");

setInterval(() => {
  if (marketTitle.textContent === "Cryptocurrency") {
    loadCryptoPrices();
  }
}, 30000);
let priceChart = null;

async function loadPriceChart(symbol) {
  const status = document.getElementById("chartStatus");
  status.textContent = "Loading historical prices...";

  try {
    const response = await fetch(
      `https://data-api.binance.vision/api/v3/klines?symbol=${symbol}&interval=1h&limit=24`
    );

    if (!response.ok) throw new Error("Chart data unavailable");

    const candles = await response.json();

    const labels = candles.map(candle =>
      new Date(candle[0]).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit"
      })
    );

    const prices = candles.map(candle => Number(candle[4]));

    const canvas = document.getElementById("priceChart");

    if (priceChart) priceChart.destroy();

    priceChart = new Chart(canvas, {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: symbol.replace("USDT", "") + " Price (USDT)",
          data: prices,
          borderColor: "#35c9e6",
          backgroundColor: "rgba(53,201,230,0.12)",
          fill: true,
          tension: 0.35,
          pointRadius: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: "#edf4ff" }
          }
        },
        scales: {
          x: {
            ticks: { color: "#91a5bc", maxTicksLimit: 6 },
            grid: { color: "#203148" }
          },
          y: {
            ticks: { color: "#91a5bc" },
            grid: { color: "#203148" }
          }
        }
      }
    });

    status.textContent = "Last 24 hourly prices · Binance";
  } catch (error) {
    status.textContent = "Chart data unavailable. Please try again.";
  }
}

document.querySelectorAll(".chart-coin").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".chart-coin").forEach(item => {
      item.classList.toggle("active", item === button);
    });

    loadPriceChart(button.dataset.symbol);
  });
});

loadPriceChart("BTCUSDT");

async function loadCryptoPrices() {
  feedStatus.textContent = "Updating market statistics...";

  try {
    const response = await fetch(
      "https://data-api.binance.vision/api/v3/ticker/24hr"
    );

    if (!response.ok) throw new Error("Feed unavailable");

    const data = await response.json();

    markets.crypto.items.forEach(item => {
      const ticker = data.find(coin => coin.symbol === item[2]);
      const element = document.getElementById("price-" + item[1]);

      if (!ticker || !element) return;

      const price = Number(ticker.lastPrice);
      const change = Number(ticker.priceChangePercent);
      const high = Number(ticker.highPrice);
      const low = Number(ticker.lowPrice);

      const color = change >= 0 ? "#36d6a0" : "#ff7185";
      const sign = change >= 0 ? "+" : "";

      element.innerHTML = `
        <div>$${price.toLocaleString("en-US", {
          maximumFractionDigits: 6
        })}</div>
        <div style="color:${color};font-size:12px;margin-top:5px">
          ${sign}${change.toFixed(2)}% (24h)
        </div>
        <div style="color:#91a5bc;font-size:10px;margin-top:5px">
          High: $${high.toLocaleString("en-US")}
          <br>
          Low: $${low.toLocaleString("en-US")}
        </div>
      `;
    });

    feedStatus.textContent =
      "Live crypto statistics · " + new Date().toLocaleTimeString();

  } catch (error) {
    feedStatus.textContent = "Market feed temporarily unavailable";
  }
}
const marketSearch = document.getElementById("marketSearch");

marketSearch.addEventListener("input", function () {
  const query = this.value.toLowerCase().trim();

  document.querySelectorAll("#marketList .market-row").forEach(row => {
    const text = row.textContent.toLowerCase();
    row.style.display = text.includes(query) ? "flex" : "none";
  });
});
const savedWatchlist = new Set(
  JSON.parse(localStorage.getItem("nexoraWatchlist") || "[]")
);

function addWatchlistButtons() {
  document.querySelectorAll("#marketList .market-row").forEach(row => {
    if (row.querySelector(".watch-button")) return;

    const name = row.querySelector(".coin-name")?.textContent;
    const symbol = row.querySelector(".coin-symbol")?.textContent;

    if (!name || !symbol) return;

    const button = document.createElement("button");
    button.className = "watch-button";
    button.textContent = savedWatchlist.has(symbol) ? "★" : "☆";
    button.style.cssText =
      "background:#17324a;color:#35c9e6;border:0;border-radius:8px;padding:10px 14px;font-size:20px;cursor:pointer;margin-left:10px";

    button.addEventListener("click", () => {
      if (savedWatchlist.has(symbol)) {
        savedWatchlist.delete(symbol);
        button.textContent = "☆";
      } else {
        savedWatchlist.add(symbol);
        button.textContent = "★";
      }

      localStorage.setItem(
        "nexoraWatchlist",
        JSON.stringify([...savedWatchlist])
      );
    });

    row.appendChild(button);
  });
}

const watchObserver = new MutationObserver(addWatchlistButtons);

watchObserver.observe(marketList, {
  childList: true
});

addWatchlistButtons();
