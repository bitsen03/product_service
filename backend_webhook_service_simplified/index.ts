import express, { Request, Response } from "express";
import bodyParser from "body-parser";
import cors from "cors";
import fs from 'fs';
import 'dotenv/config';
import * as cron from "cron";
import Redis from 'ioredis';
import unixToCreatedTime from "./utils/unixToCreatedTime";

const app = express();
const port = process.env.PORT;
app.use(bodyParser.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));


let providerSettings = {
  recordsTTL: 60 * 60 * 24 * 3 // 3 дня
};

let ca_path = (process.env.REDIS_CA_PATH) as string;
let redis_port = Number(process.env.REDIS_PORT);

const redisClient = new Redis({
  host: process.env.REDIS_HOST,
  port: redis_port,
  password: process.env.REDIS_PASSWORD,
  tls: {
    ca: fs.readFileSync(ca_path),
  }
});

const webToken = process.env.WEB_TOKEN;

app.post(`/bitrix24`, async (request: Request, response: Response) => {

  const tokenFromRequest = request.body?.auth?.application_token;

  if (webToken !== tokenFromRequest) {
    console.error('Invalid token');
    response.status(401).end();
    return;
  }

  let org_id = '-1';
  const data = request.body.data;
  const fielId = data.FIELDS.ID;
  const last_modified = request.body.ts;

  if (!data?.FIELDS?.ID || !request.body.ts) {
    return response.status(400).json({ error: "Missing required fields" });
  }
  
  const keyRedis = `${org_id}:lead:${fielId}:${last_modified}`;

  const body = {
    ID: fielId,
    created_time: unixToCreatedTime(last_modified),
  }

  try {
    await redisClient.set(keyRedis, JSON.stringify(body), "EX", providerSettings.recordsTTL);
    response.status(200).json({ message: "Data saved successfully" });
  } catch (error) {
    console.error("Error setting data in Redis:", error);
    return response.status(500).json({ error: "Internal Server Error" });
  }

});

app.listen(port, () => {
  console.log(`listening on port ${port}`);
});

