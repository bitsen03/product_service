import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import Redis from "ioredis";
import fs from "fs";
import { CronJob } from "cron";
import "dotenv/config";
import normalizeDateString from "./utils/normalizeDateString";
import { LeadData, HistoryItem } from "./types/data";

const app = express();
app.use(bodyParser.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));

const redisPort = Number(process.env.REDIS_PORT);
const caPath = process.env.REDIS_CA_PATH as string;

const redisClient = new Redis({
  host: process.env.REDIS_HOST,
  port: redisPort,
  password: process.env.REDIS_PASSWORD,
  tls: {
    ca: fs.readFileSync(caPath),
  },
});

type ResAllLead = {
  keys: string[];
  values: string[];
}

const scanKeys = async (pattern: string): Promise<string[]> => {
  let cursor = "0";
  const keys: string[] = [];

  do {
    const [nextCursor, foundKeys] = await redisClient.scan(cursor, "MATCH", pattern, "COUNT", 100);
    cursor = nextCursor;
    keys.push(...foundKeys);
  } while (cursor !== "0");

  return keys;
};

const readAllLeadFromRedis = async (): Promise<ResAllLead | void> => {
  try {
    const keys = await scanKeys("*lead:*");
    console.log(`Найдено ключей: ${keys.length}`);

    if (keys.length === 0) {
      return;
    }

    const values = await redisClient.mget(...keys);
    
    return {values: values.filter((val): val is string => val !== null), keys}
  } catch (err) {
    console.error("Ошибка при чтении из Redis:", err);
    return;
  }
};


const stageHistoryHook = async (OWNER_ID: number, CREATED_TIME: string): Promise<HistoryItem[]> => {
  try {
    const response = await fetch("https://b24-0p9ayu.bitrix24.ru/rest/9/ukh8bsoomg0mya4m/crm.stagehistory.list", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        entityTypeId: 2,
        order: { CREATED_TIME: "ASC" },
        filter: {
          OWNER_ID,
          ">=CREATED_TIME": CREATED_TIME,
        },
        select: ["ID", "STAGE_ID", "CREATED_TIME"],
      }),
    });

    if (!response.ok) {
      throw new Error(`Ошибка API: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const items = (data.result.items || []).map((item: HistoryItem) => ({
      ...item,
      OWNER_ID
    }));
    return items;
  } catch (error) {
    console.error("Ошибка при запросе stageHistoryHook:", error);
    return [];
  }
};

const findOldestLead = (leads: LeadData[]): LeadData | null => {
  if (leads.length === 0) return null;

  return leads.reduce((prev, curr) => {
    const prevTime = Date.parse(normalizeDateString(prev.created_time));
    const currTime = Date.parse(normalizeDateString(curr.created_time));
    return prevTime < currTime ? prev : curr;
  });
};

const filterValidHistoryItems = (historyList: HistoryItem[], leads: LeadData[]): HistoryItem[] => {
  const leadTimesSet = new Set(leads.map(lead => normalizeDateString(lead.created_time)));
  return historyList.filter(item => leadTimesSet.has(normalizeDateString(item.CREATED_TIME)));
};

const saveHistoryItemsInParts = async (items: HistoryItem[], keys: string[], ttlSeconds = 60 * 60 * 24 * 3) => {
  const pipeline = redisClient.pipeline();

  items.forEach(item => {
    const key = `lead_history:${item.OWNER_ID}:${item.ID}`;
    pipeline.set(key, JSON.stringify(item), "EX", ttlSeconds);
  });

  try {
      await pipeline.exec();
      await redisClient.del(...keys);
      console.log(`Удалено ключей: ${keys.length}`);
  } catch (err) {
    console.error("Ошибка при сохранении записей в Redis:", err);
  }
};

const dataWorkerService = async (): Promise<void> => {
  try {
    const dataRedis = await readAllLeadFromRedis();
    
    if (!dataRedis){
      return;
    }

    const {values, keys} = dataRedis;

    if (values.length === 0) {
      console.log("Нет данных в Redis для обработки");
      return;
    }

    const parsedValues: LeadData[] = values.map(val => JSON.parse(val));

    const oldest = findOldestLead(parsedValues);

    if (!oldest) {
      console.log("Нет старых лидов для обработки");
      return;
    }

    const historyList = await stageHistoryHook(Number(oldest.ID), oldest.created_time);

    const validHistoryItems = filterValidHistoryItems(historyList, parsedValues);
    await saveHistoryItemsInParts(validHistoryItems, keys);
    console.log(`Сохранено ${validHistoryItems.length} валидных записей в Redis`);
  

  } catch (error) {
    console.error("Ошибка в dataWorkerService:", error);
  }
};

new CronJob(
  "0 */15 * * * *",
  async () => {
    try {
      await dataWorkerService();
    } catch (error) {
      console.error("Ошибка в Cron задаче:", error);
    }
  },
  null,
  true,
  "Europe/Moscow"
);