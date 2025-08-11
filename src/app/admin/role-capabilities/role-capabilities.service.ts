import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class RoleCapabilitiesService {

  constructor(private http:HttpClient) { }
  
  submitRoleCapabilities(roleCapabilitiesData: any, id:number):Observable<any> {
    return this.http.post(environment.api_base_url + 'role/capabilities/'+id, roleCapabilitiesData);
  }
  
	getRoles(): Observable<any> {
	  return this.http.get(environment.api_base_url+'role');
  }
	
	getRoleByID(id): Observable<any> {
	  return this.http.get(environment.api_base_url+'role/edit/'+id);
  }
	
	getInvoice(): Observable<any> {
	  return this.http.get(environment.api_base_url+'donation/print/1');
  }

}
