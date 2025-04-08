import { FileItemType } from ".";

export interface IYandexDiskSourceFileItem {
    size: number;
    name: string;
    type: FileItemType;
    created: string;
    modified: string;
    sourcePath: string;
    sha256: string;
    revision: number;
    status: YandexDiskSourceFileItemStatus;
    items: IYandexDiskCallFileItem[];
};

export class YandexDiskSourceFileItem implements IYandexDiskSourceFileItem {
    public size!: number;
    public name!: string;
    public type!: FileItemType;
    public created!: string;
    public modified!: string;
    public sourcePath!: string;
    public sha256!: string;
    public revision!: number;
    public status!: YandexDiskSourceFileItemStatus;
    public items!: IYandexDiskCallFileItem[];

    constructor(obj: any) {
        try {

            this.size = obj.size;
            this.type = FileItemType.Undefined;
            this.name = obj.name;
            this.created = obj.created;
            this.modified = obj.modified;
            this.sourcePath = obj.path;
            this.sha256 = obj.sha256;
            this.revision = obj.revision;
            this.status = YandexDiskSourceFileItemStatus.NotStarted;
            this.items = [];

        } catch (error) {

            console.log(`Can't create YandexDiskFileItem: ${error}`);

        }

    }
};





export enum YandexDiskSourceFileItemStatus {
    NotStarted = 0,
    InProcess = 1,
    Done = 2,
    Error = 3,
}

export interface IYandexDiskCallFileItem {
    size: number;
    name: string;
    sourcePath: string;
    localPath: string;
    lastModifiedTime: Date;
    status: YandexDiskCallFileItemStatus
    type: FileItemType;
};

export class YandexDiskCallFileItem implements IYandexDiskCallFileItem {
    public size!: number;
    public name!: string;
    public type!: FileItemType;
    public sourcePath!: string;
    public localPath!: string;
    public lastModifiedTime!: Date;
    public status!: YandexDiskCallFileItemStatus

    constructor() {
        this.status = YandexDiskCallFileItemStatus.NotStarted;
        this.type = FileItemType.Undefined;
    }
}

export enum YandexDiskCallFileItemStatus {
    NotStarted = 0,
    InProcess = 1,
    Separated = 2,
    //PreTranscribed = 3,
    //ReSeparateTranscribe = 4,
    //RoleAssigned = 4,
    Done = 3,
    Error = 4,
}