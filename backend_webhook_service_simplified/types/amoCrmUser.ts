export interface IAmoCrmUserLigthInfo {
    user_name: string;
    user_id: number;
    user_email: string;
}

export class AmoCrmUserLigthInfo implements IAmoCrmUserLigthInfo {

    public user_name!: string;
    public user_id!: number;
    public user_email!: string;

    constructor() { 

    }

}

export interface IAmoCrmUser {
    id: number;
    name: string;
    email: string;
    lang: string;
    rights: IAmoCrmUserRights;
    _links: IAmoCrmLinks;
}


interface IAmoCrmLinks {
    self: Self;
}

interface Self {
    href: string;
}

interface IAmoCrmUserRights {
    leads: IAmoCrmLeads;
    contacts: IAmoCrmLeads;
    companies: IAmoCrmLeads;
    tasks: IAmoCrmTasks;
    mail_access: boolean;
    catalog_access: boolean;
    files_access: boolean;
    status_rights: IAmoCrmStatusUserRight[];
    catalog_rights: IAmoCrmCatalogRight[];
    custom_fields_rights?: any;
    oper_day_reports_view_access: boolean;
    oper_day_user_tracking: boolean;
    is_admin: boolean;
    is_free: boolean;
    is_active: boolean;
    group_id?: any;
    role_id?: any;
}

interface IAmoCrmCatalogRight {
    catalog_id: number;
    rights: IAmoCrmLeads;
}

interface IAmoCrmStatusUserRight {
    entity_type: string;
    pipeline_id: number;
    status_id: number;
    rights: IAmoCrmStatusUserRights;
}

interface IAmoCrmStatusUserRights {
    view: string;
    edit: string;
    delete: string;
}

interface IAmoCrmTasks {
    edit: string;
    delete: string;
}

interface IAmoCrmLeads {
    view: string;
    edit: string;
    add: string;
    delete: string;
    export: string;
}