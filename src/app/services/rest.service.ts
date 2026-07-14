import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { State } from './state.service';
@Injectable({
    providedIn: 'root'
})
export class Rest {

    //  public apiurl = "https://fm.shreeiot.com/api";

    public apiurl =
        document.location.hostname == "localhost"
            ? "http://localhost:20048" :
            document.location.protocol + `//` + document.location.hostname + `/api`

    constructor(private _http: HttpClient, private _state: State) {
    }

    public x(data: any) {
        const httpOptions = {
            headers: new HttpHeaders
                ({
                    token: localStorage.getItem("token") || ''
                })
        };
        return this._http.post(this.apiurl, data, httpOptions);
    }

    public login(data: any) {
        return this._http.post(this.apiurl + "/login", data);
    }

    public getDevices() {
        return this._http.get(this.apiurl + "/getUserDevices",
            {
                headers: new HttpHeaders
                    (
                        {
                            Authorization: this._state.token || ''
                        })
            });
    }



    public getReports(id: string, from: string, to: string) {
        const data = { id, from, to };
        return this._http.post(this.apiurl + "/getReports", data,
            {
                headers: new HttpHeaders
                    (
                        {
                            Authorization: this._state.token || ''
                        }
                    )
            });
    }

    public getMonthReports(id: string, from: string, to: string) {
        const data = { id, from, to };
        return this._http.post(this.apiurl + "/getMonthReports", data,
            {
                headers: new HttpHeaders
                    (
                        {
                            Authorization: this._state.token || ''
                        }
                    )
            }
        );
    }



}

