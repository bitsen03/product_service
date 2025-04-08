export interface IRecordResourceState {
    dateTimeFrom: string;
    //dateTimeTo: string;
};

export class RecordResourceState implements IRecordResourceState {
    public dateTimeFrom!: string;
    //public dateTimeTo!: string;

    constructor() {
        
    }
}