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
