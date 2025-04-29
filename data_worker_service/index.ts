import  express from "express";
import cors from "cors"
import bodyParser from "body-parser";
import Redis from 'ioredis';
import fs from 'fs';
import { CronJob } from 'cron';
import 'dotenv/config';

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
      const keys = await redisClient.keys('*');
  
      console.log(`Найдено ключей: ${keys.length}`);
  
      for (const key of keys) {
        const value = await redisClient.get(key);
        console.log(`Ключ: ${key}`);
        console.log(`Значение: ${value}`);
      }
    } catch (err) {
      console.error('Ошибка при чтении из Redis:', err);
    }
  }

  const job = new CronJob(
    '*/10 * * * * *', // Каждые 15 минут
    () => {
      readAllFromRedis();
    },
    null,
    true, // Запустить сразу после создания
    'Europe/Moscow' // Укажите ваш часовой пояс
  );

