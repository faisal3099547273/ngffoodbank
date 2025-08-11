import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';
import { Donors } from './donors';

@Injectable({
  providedIn: 'root'
})
export class DonorsService {

  
  constructor(private http:HttpClient) { }
  
  addDonor(donorData: any):Observable<any> {
    //console.log(donorData);
    return this.http.post(environment.api_base_url + 'donor/add', donorData);
  }
  
  editDonor(id: number): Observable<any> {
	  return this.http.get(environment.api_base_url+'donor/edit/'+id);
  }

  updateDonor(id: number, donorData: Donors):Observable<any> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type':  'application/json'
      })
    };
    return this.http.post(environment.api_base_url + 'donor/update/'+id, donorData, httpOptions);
  }

  listDonor(term:string, page:number){
    return this.http.post(environment.api_base_url+'donor?page='+page, {term: term});
  }

  deleteDonor(id: number):Observable<any> {
    return this.http.delete(environment.api_base_url + 'donor/delete/'+id);
  }

}
