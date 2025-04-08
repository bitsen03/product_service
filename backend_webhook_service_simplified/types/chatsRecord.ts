import { IUserChatMessage, IClient } from ".";

export interface IChatsRecord {
    user_id: string;
    user_email: string;
    chatHistory: IUserChatMessage[];
    analysis: JSON;
    client: IClient;
    analyzed: boolean;
};

export class ChatsRecord implements IChatsRecord {
    public user_id: string;
    public user_email: string;
    public chatHistory: IUserChatMessage[];
    public analysis: JSON;
    public client!: IClient;
    public analyzed: boolean;
    constructor() {
        this.user_id = '';
        this.user_email = '';
        this.chatHistory = [];
        this.analysis = <JSON>{};
        this.analyzed = false;
    }
};