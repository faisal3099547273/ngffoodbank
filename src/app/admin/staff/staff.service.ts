import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';
import { Staff } from './staff';

@Injectable({
  providedIn: 'root'
})
export class StaffService {
  
  constructor(private http:HttpClient) { }
  
  addStaff(staffData: any):Observable<any> {
    //console.log(staffData);
    return this.http.post(environment.api_base_url + 'staff/add', staffData);
  }
  
  editStaff(id: number): Observable<any> {
	  return this.http.get(environment.api_base_url + 'staff/edit/'+id);
  }

  updateStaff(id: number, staffData: Staff):Observable<any> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type':  'application/json'
      })
    };
    return this.http.post(environment.api_base_url + 'staff/update/'+id, staffData, httpOptions);
  }

  listStaff(term:string, page:number){
    return this.http.post(environment.api_base_url + 'staff?page='+page, {term: term});
  }

  deleteStaff(id: number):Observable<any> {
    return this.http.delete(environment.api_base_url + 'staff/delete/'+id);
  }

}
