import { SourceProviderItemStatus, SourceProviderItemType } from ".";

export interface ISourceProviderItemMetadata {
    localPath: string;
    clientId: string,
    fileName: string,
    managerId: string;
    managerSystemId: string;
    managerEmail: string;
    leadId: string;
    callType: string;
    duration: number;
    //managerId: FileItemType
    //linkItemType: FileItemType
};

export class SourceProviderItemMetadata implements ISourceProviderItemMetadata {
    public localPath!: string;
    public clientId!: string;
    public fileName!: string;
    public managerId!: string;
    public managerSystemId!: string;
    public managerEmail!: string;
    public leadId!: string;
    public callType!: string;
    public duration!: number;
}

export interface ISourceProviderItem {
    id?: string;
    org_id: string;
    src: any;
    itemlastmodified: Date;
    provider: SourceProviderItemType;
    status: SourceProviderItemStatus;
    link: string;
    metadata: ISourceProviderItemMetadata;
};

 
export class SourceProviderItem implements ISourceProviderItem {
    public id?: string;
    public org_id!: string;
    public src!: any;
    public itemlastmodified!: Date;
    public provider!: SourceProviderItemType;
    public status!: SourceProviderItemStatus;
    public link!: string;
    public metadata!: SourceProviderItemMetadata;

    constructor() {
        this.id = '';
        this.org_id = '';
        this.src = '';
        //this.itemlastmodified = undefined;
        this.provider = SourceProviderItemType.Undefined;
        this.status = SourceProviderItemStatus.NotStarted;
        this.link = '';
        //this.metadata = '';
    }
};

export enum FileItemType {
    Undefined = 0,
    Zip = 1,
    Mp3 = 2,
    GSM = 3,
    Mp4 = 4,
    Wav = 5,
}


// export interface IYandexDiskSourceFileItem {
//     size: number;
//     name: string;
//     type: YandexDiskFileItemType;
//     created: string;
//     modified: string;
//     sourcePath: string;
//     sha256: string;
//     revision: number;
//     status: YandexDiskSourceFileItemStatus;
//     items: IYandexDiskCallFileItem[];
// };

// export interface IAmoCrmNote {
//     id: number;
//     entity_id: number;
//     created_by: number;
//     updated_by: number;
//     created_at: number;
//     updated_at: number;
//     responsible_user_id: number;
//     group_id: number;
//     note_type: string;
//     params: IAmoCrmNoteParams;
//     account_id: number;
//     _links: IAmoCrmNoteLinks;
//     status: amoCrmNoteStatus;
//   }