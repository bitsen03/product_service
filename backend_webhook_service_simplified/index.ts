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

const redisClient = new Redis({
  host: process.env.REDIS_HOST,
  port: redis_port,
  password: process.env.REDIS_PASSWORD,
  tls: {
    ca: fs.readFileSync(ca_path),
  }
});

const webToken = process.env.WEB_TOKEN;

app.post(`/:orgid/bitrix24`, async (request: Request, response: Response) => {

  const tokenFromRequest = request.body?.auth?.application_token;

  if (webToken !== tokenFromRequest) {
    console.error('Invalid token');
    response.status(401).end();
    return;
  }

  try {
    let org_id = '-1';
    console.log(request.body)
console.log(1)
    const leadId = request.body.data.FIELDS.ID;
    const auth = request.body.auth;
    
    const params = {
      id: leadId,
      auth: auth.application_token
    };
	console.log(params)
    const url = `${auth.client_endpoint}/crm.lead.get.json`;
    
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(params),
      });
    
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
    
      const resJSON = await res.json();
      console.log(resJSON);
      console.log('ura');
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    

    try {

      if (redisClient.status != "ready") {

        console.log('status!!!!!!!');
        console.log(JSON.stringify(redisClient.status));
        //await redisClient.connect();
      }


    } catch (error) {
      console.log('error!!!!!!!');
      console.log(error);
    }


    try {

      org_id = request.params.orgid;

    } catch (error) {

      console.log('Can not find orgid');
      response.status(500).end();

    }


    if (true) {


      try {

        let leadsstatuses = request?.body?.leads?.status;
        console.log(`leadsstatuses ${leadsstatuses}`)

        if (leadsstatuses != undefined && leadsstatuses?.length > 0) {

          for (let status of leadsstatuses) {

            let isStatusChangedWebHook = (status?.status_id != undefined) && (status?.old_status_id != undefined);

            if (isStatusChangedWebHook) {

              let lead_id = status?.id;
              //let status_id = status?.status_id;
              let last_modified = status?.last_modified

              redisClient.set(`${org_id}:lead:${lead_id}:${last_modified}`, JSON.stringify(request.body), "EX", (60*60*24*3), function (err: any) {
                if (err) {
                  console.error(`can not set lead status`);
                  console.error(`${request?.body?.leads}`);
                  console.error(err);
                  //redisClient.disconnect();
                }
              });

            }

          }

        }



        let leadsnotes = request?.body?.leads?.note;
        console.log(`leadsstatuses ${leadsstatuses}`)

        if (leadsnotes != undefined && leadsnotes.length > 0) {

          for (let noteItem of leadsnotes) {

            let isNote = (noteItem?.note?.note_type != undefined);

            let isNoteCall = isNote && (noteItem?.note?.note_type == 11 || noteItem?.note?.note_type == 10)

            if (isNoteCall) {

              let lead_id = noteItem?.note?.element_id;
              let updated_at = noteItem?.note?.updated_at ?? noteItem?.note?.created_at;


              redisClient.set(`${org_id}:lead:${lead_id}:${updated_at}`, JSON.stringify(request.body), "EX", providerSettings.recordsTTL, function (err: any) {
                if (err) {
                  console.error(`can not set lead note`);
                  console.error(`${request?.body?.leads}`);
                  console.error(err);
                  //redisClient.disconnect();
                }
              });

            }


          }

        }


        let contactsnotes = request?.body?.contacts?.note;

        console.log(`contactsnotes ${contactsnotes}`)
        if (contactsnotes != undefined && contactsnotes.length > 0) {

          for (let noteItem of contactsnotes) {

            let isNote = (noteItem?.note?.note_type != undefined);

            let isNoteCall = isNote && (noteItem?.note?.note_type == 11 || noteItem?.note?.note_type == 10)

            if (isNoteCall) {

              let contact_id = noteItem?.note?.element_id;
              let created_at = noteItem?.note?.created_at ?? noteItem?.note?.updated_at;


              redisClient.set(`${org_id}:contact:${contact_id}:${created_at}`, JSON.stringify(request.body), "EX", providerSettings.recordsTTL, function (err: any) {
                if (err) {
                  console.error(`can not set contact note`);
                  console.error(`${request?.body?.contacts}`);
                  console.error(err);
                  //redisClient.disconnect();
                }
              });

            }


          }

        }

      } catch (error) {


        console.error(`error happenned during processing`);
        console.error(error);

        //redisClient.disconnect();

      }

      response.status(200).end();

    } else {


      console.log(`orgProviderSettings.has(org_id) false ${org_id}`);

      response.status(500).end();

    }

  } catch (error) {


    console.error(`common error happenned during processing`);

    response.status(200).end();

  }

});

app.listen(port, () => {
  console.log(`listening on port ${port}`);
});

 app.get('/', async (req, res) => {
   const urlWebHook = 'https://b24-01zv5a.bitrix24.ru/rest/9/6e40cxzty4bl98l8';
   try {
       const response = await fetch(`${urlWebHook}/crm.deal.list`);
       const data = await response.json();
       res.json(data); // Возвращаем данные клиенту
   } catch (error) {
       console.error('Error fetching data:', error);
       res.status(500).send('Error fetching data');
   }
 });
// app.get('/', async (req, res) => {
  
//   const urlWebHook = 'https://b24-01zv5a.bitrix24.ru/rest/9/6e40cxzty4bl98l8';

//   try {
//       const response = await fetch(`${urlWebHook}/crm.lead.fields`);
//       const data = await response.json();
//       res.json(data); // Возвращаем данные клиенту
//   } catch (error) {
//       console.error('Error fetching data:', error);
//       res.status(500).send('Error fetching data');
//   }
// })
