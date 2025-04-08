export interface IOrgSettings {

    locale: string;
    timeZone: string;

    callYandexDiskProviderEnabled: boolean;
    yandex_access_token: string;
    yandex_uri_path: string;
    yandexCallFilenamePattern: string;
    yandexCallFilenameMatchPattern: IMatchPatternField[];


    callAmoCrmProviderEnabled: boolean;
    amoCrmDomain: string;
    amoCrmAccessToken: string;
    amoCrmDateTimeFrom: string;
    amoCrmNotesFilter: string;
    amoCrmCallFilenamePattern: string;
    amoCrmCallFilenameMatchPattern: IMatchPatternField[];
    amoCrmFilters: IAmoCrmFilters;

    minimumCallDurationSecondsLimit: number;

    diarizationSettings: IDiarizationSettings;

    callDefaultAnalysisParametersEnabled: boolean;
    callCustomAnalysisParametersEnabled: boolean;

    callCustomAnalysisEditParametersEnabled: boolean;

    callRoleAssignitionOpenAIModelOrganizationEnabled: boolean;
    callRoleAssignitionOpenAIModelOrganization: string;

    callAnalysisOpenAIModelOrganizationEnabled: boolean;
    callAnalysisOpenAIModelOrganization: string;

    motivationSettings: IMotivationSettings;

    providerFilterCallSettings: IProviderFilterCallSettings;

    sourceProviders: ISourceProviders;
};


export class OrgSettings implements IOrgSettings {

    public locale!: string;
    public timeZone!: string;

    public yandex_access_token!: string;
    public yandex_uri_path!: string;
    public yandexCallFilenamePattern!: string;
    public yandexCallFilenameMatchPattern!: IMatchPatternField[];
    public amoCrmCallFilenamePattern!: string;
    public amoCrmCallFilenameMatchPattern!: MatchPatternField[];

    public callDefaultAnalysisParametersEnabled!: boolean;
    public callCustomAnalysisParametersEnabled!: boolean;

    public callCustomAnalysisEditParametersEnabled!: boolean;

    public callYandexDiskProviderEnabled!: boolean;
    public callAmoCrmProviderEnabled!: boolean;
    public amoCrmDomain!: string;
    public amoCrmAccessToken!: string;
    public amoCrmDateTimeFrom!: string;
    public amoCrmNotesFilter!: string;
    public amoCrmFilters!: IAmoCrmFilters;

    public minimumCallDurationSecondsLimit!: number;

    public diarizationSettings!: IDiarizationSettings;

    public callRoleAssignitionOpenAIModelOrganizationEnabled!: boolean;
    public callRoleAssignitionOpenAIModelOrganization!: string;

    public callAnalysisOpenAIModelOrganizationEnabled!: boolean;
    public callAnalysisOpenAIModelOrganization!: string;

    public motivationSettings!: IMotivationSettings;

    public providerFilterCallSettings!: IProviderFilterCallSettings;


    public sourceProviders!: ISourceProviders;

    constructor() {
        this.yandex_access_token = '';
        this.yandex_uri_path = `${process.env.NEXT_PUBLIC_YANDEX_DISK_DEFAULT_URI}`;
        this.yandexCallFilenamePattern = '';
        this.yandexCallFilenameMatchPattern = [];
        this.amoCrmCallFilenamePattern = '';
        this.amoCrmCallFilenameMatchPattern = [];
        this.callDefaultAnalysisParametersEnabled = false;
        this.callCustomAnalysisParametersEnabled = false;
        this.callCustomAnalysisEditParametersEnabled = false;
        this.callYandexDiskProviderEnabled = false;
        this.callAmoCrmProviderEnabled = false;
        this.amoCrmNotesFilter = '';//`filter[note_type][0]=call_in&filter[note_type][1]=call_out`
        this.amoCrmDomain = '';
        this.amoCrmAccessToken = '';

        this.diarizationSettings = new DiarizationSettings();

        this.minimumCallDurationSecondsLimit = 0;

        this.callRoleAssignitionOpenAIModelOrganizationEnabled = false;
        this.callAnalysisOpenAIModelOrganizationEnabled = false;

        this.providerFilterCallSettings = new ProviderFilterCallSettings();
    }
};

export interface IMatchPatternField {
    name: string;
    position: number;
}

export class MatchPatternField implements IMatchPatternField {
    public name!: string;
    public position!: number;
    constructor() {
        this.name = ``;
        this.position = -1;
    }
}


export interface IMotivationSettings {
    enabled: boolean;
    jobsCronTime: string;
    reportAggregateFunction: string;
    reportDateFilterType: string;
    reportDefaultParameters: boolean;
    reportCustomParameters: boolean;

}

export class MotivationSettings implements IMotivationSettings {

    public enabled!: boolean;
    public jobsCronTime!: string;
    public reportAggregateFunction!: string;
    public reportDateFilterType!: string;
    public reportDefaultParameters!: boolean;
    public reportCustomParameters!: boolean;

    constructor() {
    }
}

export interface IDiarizationSettings {
    enabled: boolean;
    channel0Role: string;
    channel1Role: string;
}

export class DiarizationSettings implements IDiarizationSettings {
    public enabled!: boolean;
    public channel0Role!: string;
    public channel1Role!: string;

    constructor() {
        this.enabled = true;
    }
}



export interface IAmoCrmFilters {
    NotesUpdatedByEmail: string[];
}


export class AmoCrmFilters implements IAmoCrmFilters {

    public NotesUpdatedByEmail!: string[];

    constructor() {
    }
}


export interface IProviderFilterCallSettings {
    takeOnlyFirstAccumulatedCallForPeriodEnabled: boolean;
    takeOnlyFirstAccumulatedCallPeriodDays: number;
}

export class ProviderFilterCallSettings implements IProviderFilterCallSettings {

    public takeOnlyFirstAccumulatedCallForPeriodEnabled!: boolean;
    public takeOnlyFirstAccumulatedCallPeriodDays!: number;

    constructor() {
        this.takeOnlyFirstAccumulatedCallForPeriodEnabled = false;
        this.takeOnlyFirstAccumulatedCallPeriodDays = -1;
    }
}


export interface ISourceProviders {
    providers: ISourceProvider[];
}

export class SourceProviders implements ISourceProviders {
    public providers: ISourceProvider[];

    constructor() {
        this.providers = [];
    }
}

export interface ISourceProvider {

    type: SourceProviderType;
    settings: ISourceProviderSettings;

}


export class SourceProvider implements ISourceProvider {

    public type!: SourceProviderType;
    public settings!: ISourceProviderSettings;

    constructor() {

        this.type = SourceProviderType.Undefined;
        this.settings = new SourceProviderSettings();

    }

}

export enum SourceProviderType {
    Undefined = "Undefined",
    AmoCrmRESTApi = "AmoCrmRESTApi",
    AmoCrmWebHooks = "AmoCrmWebHooks"
}

export interface ISourceProviderSettings {

}

export class SourceProviderSettings implements ISourceProviderSettings {

}


export interface ISourceProviderSettingsAmoCrmRESTApiSettings extends ISourceProviderSettings {

    client_id: string;
    client_secret: string;
    state: string;
    code: string;
    referer: string;
    platform: string;
    redirect_url: string;

    token_type: string;
    expires_in: number
    access_token: string;
    refresh_token: string;

    token_datetime: string;


    amoCrmFilters: IAmoCrmFilters;
    AmoCrmNotesFilter: string;
}

export class SourceProviderSettingsAmoCrmRESTApiSettings implements ISourceProviderSettingsAmoCrmRESTApiSettings {


    public client_id!: string;
    public client_secret!: string;
    public state!: string;
    public code!: string;
    public referer!: string;
    public platform!: string;
    public redirect_url!: string;


    public token_type!: string;
    public expires_in!: number
    public access_token!: string;
    public refresh_token!: string;

    public token_datetime!: string;

    public amoCrmFilters!: IAmoCrmFilters;
    public AmoCrmNotesFilter!: string;


    constructor() {

    }

}

export interface IAmoCrmLeadStatusFilter {
    toLeadStatusTitles: string[];
    fromLeadStatusTitles: string[];
}

export class AmoCrmLeadStatusFilter implements IAmoCrmLeadStatusFilter {

    public toLeadStatusTitles: string[];
    public fromLeadStatusTitles: string[];
    
    constructor() {
        this.toLeadStatusTitles = [];
        this.fromLeadStatusTitles = [];
    }
}

export interface IAmoCrmNotesFilter {
    noteTypes: number[];
}

export class AmoCrmNotesFilter implements IAmoCrmNotesFilter {

    public noteTypes: number[];
    
    constructor() {

        this.noteTypes = [];
    }
}

export interface ISourceProviderSettingsAmoCrmWbHooksSettings extends ISourceProviderSettings {

    enabled: boolean;

    recordsTTL: number;

    amoCrmLeadStatusFilter: IAmoCrmLeadStatusFilter;
    AmoCrmNotesFilter: IAmoCrmNotesFilter;
}

export class SourceProviderSettingsAmoCrmWbHooksSettings implements ISourceProviderSettingsAmoCrmWbHooksSettings {

    public enabled!: boolean;
    public recordsTTL!: number;
    public amoCrmLeadStatusFilter!: IAmoCrmLeadStatusFilter;
    public AmoCrmNotesFilter!: IAmoCrmNotesFilter;

    constructor() {

        this.recordsTTL = 87000;
    }

}