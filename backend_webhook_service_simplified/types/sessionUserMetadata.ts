export interface ISessionUserMetadata {
    chatHistory: IUserChatMessage[];
    isCallEnded: boolean;
    client: IClient;
    analysis: JSON;
};

export class SessionUserMetadata implements ISessionUserMetadata {
    public chatHistory!: IUserChatMessage[];
    public isCallEnded!: boolean;
    public client!: IClient;
    public analysis: JSON;
    constructor() {
        this.chatHistory = [];
        this.analysis = <JSON>{};
        this.isCallEnded = false;
    }
};

// export type SessionUserMetadata = {
//     chatHistory: UserChatMessage[];
// };

export interface IClient {
    name: string;
    short_description: string;
    description: string;
    promt: string;
}

export class Client implements IClient {
    name!: string;
    short_description!: string;
    description!: string;
    promt!: string;
    constructor() {
    }
};

export interface IUserChatMessage {
    role: string;
    content: string;
}

export class UserChatMessage implements IUserChatMessage {
    public role!: string;
    public content!: string;
    constructor() {
    }
};