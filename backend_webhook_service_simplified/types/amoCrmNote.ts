export interface IAmoCrmNote {
  id: number;
  entity_id: number;
  created_by: number;
  updated_by: number;
  created_at: number;
  updated_at: number;
  responsible_user_id: number;
  group_id: number;
  note_type: string;
  params: IAmoCrmNoteParams;
  account_id: number;
  _links: IAmoCrmNoteLinks;
  status: amoCrmNoteStatus;
}

export enum amoCrmNoteStatus {
  NotStarted = 0,
  InProcess = 1,
  Done = 2,
  Error = 3,
}

export interface IAmoCrmNoteParams {
  uniq: string;
  duration: number;
  source: string;
  link: string;
  phone: string;
  call_result: any;
  call_status: any;
}

export interface IAmoCrmNoteLinks {
  self: IAmoCrmNoteSelf
}

export interface IAmoCrmNoteSelf {
  href: string
}
