import  express from "express";
import cors from "cors"
import bodyParser from "body-parser";
import Redis from 'ioredis';
import fs from 'fs';
import { CronJob } from 'cron';
import 'dotenv/config';
import { RedisData } from "./types/data";
import normalizeDateString from "./utils/normalizeDateString";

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
      const keys = await redisClient.keys('*lead:*');
  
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
          '>=CREATED_TIME': CREATED_TIME 
        },
        select: ['ID', 'STAGE_ID', 'CREATED_TIME']
      })
    });

    const data = await response.json()
    return data.result.items;
  }
  


  const dataWorkerServise = async () => {

    const keys = await readAllFromRedis();

    if (!keys) {
      return;
    }

    const values = await Promise.all(keys.map(async (key) => {
     const dataRedis = await redisClient.get(key);
    //  await redisClient.del(key);
     return dataRedis;
    }));
    console.log(values)
    const parsedValues = values
    .filter((val): val is string => val !== null) // убрать null
    .map(val => JSON.parse(val) as {ID: string, created_time: string}); // парсинг


    let oldest = null;
    if (parsedValues.length > 0) {

      oldest = parsedValues.reduce((prev, curr) => {
        return new Date(normalizeDateString(prev.created_time)) < new Date(normalizeDateString(curr.created_time)) ? prev : curr;
      });

      const {ID, created_time} = oldest;

      const historyList = await stageHistoryHook(+ID, created_time);
      const stageIds = parsedValues.map(v => v.created_time)
      console.log(stageIds)
      console.log(historyList)
      const validHistoryItems = historyList.filter((item: {ID: string, STAGE_ID: string,  CREATED_TIME: string}) => stageIds.includes(item.STAGE_ID) )
      console.log(validHistoryItems)
      return validHistoryItems;
    }



    

    // console.log(historyList)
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
    '*/15 * * * * *', // Каждые 15 минут
    () => {
      dataWorkerServise()
    },
    null,
    true, // Запустить сразу после создания
    'Europe/Moscow' // Укажите ваш часовой пояс
  );




