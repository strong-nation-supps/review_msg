const express = require("express");
const fs = require("fs-extra");
const path = require("path");
require("dotenv").config();

const app = express();
app.use(express.json());

const LOG_DIR = path.join(__dirname, "logs");
const LOG_FILE = path.join(LOG_DIR, "webhook-log.json");

fs.ensureDirSync(LOG_DIR);

async function saveLog(data) {
  let logs = [];

  if (await fs.pathExists(LOG_FILE)) {
    logs = await fs.readJson(LOG_FILE);
  }

  logs.unshift({
    time: new Date().toISOString(),
    payload: data
  });

  logs = logs.slice(0, 100);

  await fs.writeJson(LOG_FILE, logs, { spaces: 2 });
}

app.get("/", (req, res) => {
  res.send("Auto Review Webhook Running ✅");
});

app.post("/shopify-delivery", async (req, res) => {
  try {
    const payload = req.body;

    console.log("Webhook received:");
    console.log(JSON.stringify(payload, null, 2));

    await saveLog(payload);

    res.status(200).send("ok");
  } catch (err) {
    console.error(err);
    res.status(500).send("error");
  }
});

app.get("/logs", async (req, res) => {
  if (!(await fs.pathExists(LOG_FILE))) {
    return res.json([]);
  }

  const logs = await fs.readJson(LOG_FILE);
  res.json(logs);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});