import { Injectable } from "@angular/core";
import { ApiHttpService, GridState, HttpRef, PagedResult } from "lib-servicios";
import { CamionesFilterModel } from "../models/camiones-filter-model";
import { Observable } from "rxjs";
import { CamionesGridModel } from "../models/camiones-grid-model";
import { UpsertCamionModel } from "../dialogs/upsert-dialog/models/upsert-model";
import { GeneralesLibService } from "../../config/generales.service";

@Injectable({
    providedIn: 'root'
})
export class CamionesHttpService {
    private url = '';
    
    constructor(private config: GeneralesLibService, private http: ApiHttpService) 
    {
        this.url = config.apiUrl + 'v1/camion/';
    }

    getAll(command: CamionesFilterModel, state: GridState, ref: HttpRef): Observable<PagedResult<CamionesGridModel>> {
        const fullUrl = this.url + 'getAll';
        return this.http.getState(fullUrl, command, state, ref);
    }

    get(id: number, ref?: HttpRef): Observable<UpsertCamionModel> {
        const fullUrl = this.url + `get`;
        return this.http.get(fullUrl, { id }, ref);
    }

    upsert(command: UpsertCamionModel, ref?: HttpRef): Observable<void> {
        const fullUrl = this.url + `upsert`;
        return this.http.post(fullUrl, command, ref);
    }

    darBaja(id: number): Observable<void> {
        const fullUrl = this.url + `dar-baja`;
        return this.http.postWithBlock(fullUrl,  {id} );
    }

    darAlta(id: number): Observable<void> {
        const fullUrl = this.url + `dar-alta`;
        return this.http.postWithBlock(fullUrl,  {id} );
    }
}