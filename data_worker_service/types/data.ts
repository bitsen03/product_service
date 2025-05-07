export type RedisData = {
    ID: string,
    created_time: string
}

export interface LeadData {
    ID: string;
    created_time: string;
}
  
export  interface HistoryItem {
    ID: string;
    STAGE_ID: string;
    CREATED_TIME: string;
    OWNER_ID: number;
}