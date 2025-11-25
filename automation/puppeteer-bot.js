import express from "express";
import bodyParser from "body-parser";
import puppeteer from "puppeteer";

const PORT = process.env.PORT || 3336;
const ENDPOINT = "/send-whatsapp";
let browser;
let page;

async function initBrowser() {
  browser = await puppeteer.launch({ headless: false });
  page = await browser.newPage();
  await page.goto("https://web.whatsapp.com");
  console.log("Abra o WhatsApp Web no navegador e escaneie o QR code.");
}

async function startServer() {
  await initBrowser();
  const app = express();
  app.use(bodyParser.json({ limit: "25mb" }));

  app.post(ENDPOINT, async (req, res) => {
    try {
      if (!page) {
        res.status(503).json({ error: "Puppeteer não inicializado" });
        return;
      }
      const { to, message, pdfBase64 } = req.body;
      // Normalizar número
      const number = to.replace(/\D/g, "");
      const url = `https://web.whatsapp.com/send?phone=${number}&text=${encodeURIComponent(message)}`;
      await page.goto(url);
      await page.waitForSelector('span[data-icon="send"]', { timeout: 60000 });
      await page.click('span[data-icon="send"]');
      // Para PDF, seria mais complexo, talvez não implementar por agora
      res.json({ ok: true });
    } catch (error) {
      console.error("Erro Puppeteer", error);
      res.status(500).json({ error: error.message });
    }
  });

  app.listen(PORT, () => console.log(`Puppeteer webhook em http://localhost:${PORT}${ENDPOINT}`));
}

startServer();