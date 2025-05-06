import  express from "express";
import cors from "cors"
import bodyParser from "body-parser";
import Redis from 'ioredis';
import fs from 'fs';
import { CronJob } from 'cron';
import 'dotenv/config';
import { RedisData } from "./types/data";

const app = express();
const port = process.env.PORT;
app.use(bodyParser.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));


let redis_port = Number(process.env.REDIS_PORT);
let ca_path = (process.env.REDIS_CA_PATH) as string;
console.log(ca_path)

const redisClient = new Redis({
    host: process.env.REDIS_HOST,
    port: redis_port,
    password: process.env.REDIS_PASSWORD,
    tls: {
      ca: fs.readFileSync(ca_path),
    }
})

async function readAllFromRedis() {
    try {
      // Получаем все ключи (можно фильтровать, например '*lead*')
      const keys = await redisClient.keys('-1:lead:*');
  
      console.log(`Найдено ключей: ${keys.length}`);
      
      return keys;
    } catch (err) {
      console.error('Ошибка при чтении из Redis:', err);
    }
  }



  const stageHistoryHook = async (OWNER_ID: number, CREATED_TIME: string) => {
    const response = await fetch('https://b24-0p9ayu.bitrix24.ru/rest/9/ukh8bsoomg0mya4m/crm.stagehistory.list', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        entityTypeId: 2,
        order: { CREATED_TIME: 'ASC' },
        filter: {
          OWNER_ID: OWNER_ID,
          // '=CREATED_TIME': CREATED_TIME  // только новые события
        },
        select: ['ID', 'STAGE_ID', 'CREATED_TIME']
      })
    });

    const data = await response.json()
    console.log(data.result.items)
  }
  


  const dataWorkerServise = async () => {

    const keys = await readAllFromRedis();
    const urlWebHook = `https://b24-01zv5a.bitrix24.ru/rest/9/jp1kwexe6lzt35a4`;

    if (!keys) {
      return;
    }

    const values = await Promise.all(keys.map((key) => redisClient.get(key)));

    const parsedValues = values
    .filter((val): val is string => val !== null) // убрать null
    .map(val => JSON.parse(val) as {ID: string, created_time: string}); // парсинг

    const historyList = await Promise.all(
      parsedValues.map(({ID, created_time}) => stageHistoryHook(+ID, created_time))
    );

    console.log(historyList)
    //   const response = await fetch(`${urlWebHook}/crm.lead.get`, {
    //     method: 'POST',
    //     headers: {
    //         'Content-Type': 'application/json',
    //         'Accept': 'application/json'
    //     },
    //     body: JSON.stringify(body)
    // });
  //   const data = await response.json();
  }
  dataWorkerServise()

  const job = new CronJob(
    '*/15 * * * * ', // Каждые 15 минут
    () => {
      readAllFromRedis()
    },
    null,
    true, // Запустить сразу после создания
    'Europe/Moscow' // Укажите ваш часовой пояс
  );




