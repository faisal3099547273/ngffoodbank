import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';
import { Referrers } from './referrers';

@Injectable({
  providedIn: 'root'
})
export class ReferrersService {

  
  constructor(private http:HttpClient) { }
  
  addReferrer(referrerData: any):Observable<any> {
    //console.log(referrerData);
    return this.http.post(environment.api_base_url + 'referrer/add', referrerData);
  }
 
  editReferrer(id: number): Observable<any> {
	  return this.http.get(environment.api_base_url+'referrer/edit/'+id);
  }

  updateReferrer(id: number, referrerData: Referrers):Observable<any> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type':  'application/json'
      })
    };
    return this.http.post(environment.api_base_url + 'referrer/update/'+id, referrerData, httpOptions);
  }
  
  updateReferrerStatus(id: number, fd: any):Observable<any> {
    return this.http.post(environment.api_base_url + 'referrer/update/status/'+id, fd);
  }

  listReferrer(term:string, page:number){
    return this.http.post(environment.api_base_url+'referrer?page='+page, {term: term});
  }

  deleteReferrer(id: number):Observable<any> {
    return this.http.delete(environment.api_base_url + 'referrer/delete/'+id);
  }

}
