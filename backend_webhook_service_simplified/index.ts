import express, { Request, Response } from "express";
import bodyParser, { json } from "body-parser";
import cors from "cors";
//import { map } from "zod";
import fs from 'fs';
import os from 'node:os';
// import { Readable } from "stream";
// import { finished } from "stream/promises";
import 'dotenv/config';
//import { schedule, getTasks } from "node-cron";
import * as cron from "cron";
//import { sleep } from "openai/core";
import { createClient } from '@supabase/supabase-js';
import Redis from 'ioredis';
import { OrgSettings, SourceProviderSettingsAmoCrmWbHooksSettings, SourceProviderType } from './types'


// backend_webhook_service-1  | {
// backend_webhook_service-1  |   event: 'ONCRMDEALUPDATE',
// backend_webhook_service-1  |   event_handler_id: '11',
// backend_webhook_service-1  |   data: { FIELDS: { ID: '3' } },
// backend_webhook_service-1  |   ts: '1745940765',
// backend_webhook_service-1  |   auth: {
// backend_webhook_service-1  |     domain: 'b24-01zv5a.bitrix24.ru',
// backend_webhook_service-1  |     client_endpoint: 'https://b24-01zv5a.bitrix24.ru/rest/',
// backend_webhook_service-1  |     server_endpoint: 'https://oauth.bitrix.info/rest/',
// backend_webhook_service-1  |     member_id: 'cd0c0800020de437c117eb81dd2d5105',
// backend_webhook_service-1  |     application_token: 'dmxl4etutf358vhmopiggc740zy0kwi8'
// backend_webhook_service-1  |   }
// backend_webhook_service-1  | }
              // const keyRedis = `${org_id}`
// {
//   "event": "ONCRMDEALUPDATE",
//   "event_handler_id": "11",
//   "data": {
//     "FIELDS": {
//       "ID": "3"
//     }
//   },
//   "ts": "1745937572",
//   "auth": {
//     "domain": "b24-01zv5a.bitrix24.ru",
//     "client_endpoint": "https://b24-01zv5a.bitrix24.ru/rest/",
//     "server_endpoint": "https://oauth.bitrix.info/rest/",
//     "member_id": "cd0c0800020de437c117eb81dd2d5105",
//     "application_token": "dmxl4etutf358vhmopiggc740zy0kwi8"
//   }
// }

// Ключ: :1:lead:undefined:undefined

// const requestHeaders: HeadersInit = new Headers();
// requestHeaders.set('Content-Type', 'application/json');

//const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

const app = express();
const port = process.env.PORT;
app.use(bodyParser.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));


//let orgProviderSettings = new Map();

let currentJobs = new Map<string, cron.CronJob>();
let currentJobsStatusInProgress = new Map<string, boolean>();
let providerSettings = {
  recordsTTL: 60 * 60 * 24 * 3 // 3 дня
};


let allTaskEnabled = false;
let jobProcessReadConfigurationWebHooksEnabled = allTaskEnabled && true;//false;
let jobProcessReadConfigurationWebHooksInProgress = false;//false;

let ca_path = (process.env.REDIS_CA_PATH) as string;
let redis_port = Number(process.env.REDIS_PORT);
// console.log(ca_path)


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

  try {

  
    // const urlWebHook = `https://b24-01zv5a.bitrix24.ru/rest/9/jp1kwexe6lzt35a4`;
    
  //   const response = await fetch(`${urlWebHook}/crm.lead.get`, {
  //     method: 'POST',
  //     headers: {
  //         'Content-Type': 'application/json',
  //         'Accept': 'application/json'
  //     },
  //     body: JSON.stringify(body)
  // });
  //   const data = await response.json();
  //   console.log(data)


    let org_id = '-1';
    const data = request.body.data;
    
    const leadId = data.FIELDS.ID;
    const last_modified = data.ts;
    console.log(last_modified );
    fetch('https://<ваш_домен_bitrix24>/rest/<ваш_user_id>/<ваш_webhook>/crm.stagehistory.list', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        entityTypeId: 2,
        order: { ID: 'ASC' },
        filter: { OWNER_ID: leadId }, // замените 1 на нужный ID сделки
        select: ['ID', 'STAGE_ID', 'CREATED_TIME']
      })
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`Ошибка HTTP: ${response.status}`);
      }
      return response.json();
    })
    .then(data => {
      console.log('Ответ Bitrix24:', data);
    })
    .catch(error => {
      console.error('Ошибка запроса:', error);
    });
    
    


    const keyRedis = `${org_id}:lead:${leadId}:${last_modified}`
    const body = {
      ID: leadId
    }

    await redisClient.set(keyRedis, JSON.stringify(request.body), "EX", (60*60*24*3), function (err: any) {
    if (err) {
      console.error(`can not set lead status`);
      console.error(`${request?.body?.leads}`);
      console.error(err);
      //redisClient.disconnect();
    } else {
      console.log('set reddis')
    }
  });

    // try {

    //   if (redisClient.status != "ready") {

    //     console.log('status!!!!!!!');
    //     console.log(JSON.stringify(redisClient.status));
    //     //await redisClient.connect();
    //   }


    // } catch (error) {
    //   console.log('error!!!!!!!');
    //   console.log(error);
    // }


    // try {

    //   org_id = request.params.orgid;

    // } catch (error) {

    //   console.log('Can not find orgid');
    //   // response.status(500).end();

    // }


    // if (true) {

    //   try {

    //     // let leadsstatuses = request?.body?.leads?.status;
        
    //     // let leadsstatuses = data?.result;
    //     console.log('////////////////////////////////')
    //     // console.log(leadsstatuses)
    //     console.log('////////////////////////////////')
    //     if (leadsstatuses != undefined && [leadsstatuses]?.length > 0) {
    //       for (let status of [leadsstatuses]) {
    //         let isStatusChangedWebHook = (status?.STATUS_ID != undefined) && (status?.MOVED_TIME != undefined);
    //         console.log(`isStatusChangedWebHook ${isStatusChangedWebHook}`)
    //         if (isStatusChangedWebHook) {

    //           let lead_id = status?.id;
    //           //let status_id = status?.status_id;
    //           let last_modified = status?.last_modified

    //           await redisClient.set(keyRedis, JSON.stringify(request.body), "EX", (60*60*24*3), function (err: any) {
    //             if (err) {
    //               console.error(`can not set lead status`);
    //               console.error(`${request?.body?.leads}`);
    //               console.error(err);
    //               //redisClient.disconnect();
    //             } else {
    //               console.log('set reddis')
    //             }
    //           });

    //           const x = await redisClient.get(keyRedis)
    //           console.log(x);

    //         }

    //       }

    //     }



    //     let leadsnotes = request?.body?.leads?.note;
    //     console.log(`leadsstatuses ${leadsstatuses}`)

    //     if (leadsnotes != undefined && leadsnotes.length > 0) {

    //       for (let noteItem of leadsnotes) {

    //         let isNote = (noteItem?.note?.note_type != undefined);

    //         let isNoteCall = isNote && (noteItem?.note?.note_type == 11 || noteItem?.note?.note_type == 10)

    //         if (isNoteCall) {

    //           let lead_id = noteItem?.note?.element_id;
    //           let updated_at = noteItem?.note?.updated_at ?? noteItem?.note?.created_at;


    //           await redisClient.set(`${org_id}:lead:${lead_id}:${updated_at}`, JSON.stringify(request.body), "EX", providerSettings.recordsTTL, function (err: any) {
    //             if (err) {
    //               console.error(`can not set lead note`);
    //               console.error(`${request?.body?.leads}`);
    //               console.error(err);
    //               //redisClient.disconnect();
    //             }
    //           });

    //         }


    //       }

    //     }


    //     let contactsnotes = request?.body?.contacts?.note;

    //     console.log(`contactsnotes ${contactsnotes}`)
    //     if (contactsnotes != undefined && contactsnotes.length > 0) {

    //       for (let noteItem of contactsnotes) {

    //         let isNote = (noteItem?.note?.note_type != undefined);

    //         let isNoteCall = isNote && (noteItem?.note?.note_type == 11 || noteItem?.note?.note_type == 10)

    //         if (isNoteCall) {

    //           let contact_id = noteItem?.note?.element_id;
    //           let created_at = noteItem?.note?.created_at ?? noteItem?.note?.updated_at;


    //           await redisClient.set(`${org_id}:contact:${contact_id}:${created_at}`, JSON.stringify(request.body), "EX", providerSettings.recordsTTL, function (err: any) {
    //             if (err) {
    //               console.error(`can not set contact note`);
    //               console.error(`${request?.body?.contacts}`);
    //               console.error(err);
    //               //redisClient.disconnect();
    //             }
    //           });

    //         }


    //       }

    //     }

    //   } catch (error) {


    //     console.error(`error happenned during processing`);
    //     console.error(error);

    //     //redisClient.disconnect();

    //   }

    //   // response.status(200).end();

    // } else {


    //   console.log(`orgProviderSettings.has(org_id) false ${org_id}`);

    //   // response.status(500).end();

    // }

  } catch (error) {


    console.error(`common error happenned during processing`);

    response.status(200).end();

  }

});

app.listen(port, () => {
  console.log(`listening on port ${port}`);
});
