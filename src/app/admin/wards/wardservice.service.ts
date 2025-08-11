import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';
@Injectable({
  providedIn: 'root'
})
export class WardserviceService {

  constructor(private http:HttpClient) { }
  addWard(receiverData: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'wards/store', receiverData);
	}

  editWard(id:number,):Observable<any> {
		return this.http.get(environment.api_base_url + 'wards/edit/'+id);
	}
  updateWard(receiverData: any,id:number,):Observable<any> {
		return this.http.post(environment.api_base_url + 'wards/update/'+id, receiverData);
	}


  listWard(term:string, page:number){
		return this.http.post(environment.api_base_url+'wards?page='+page, {term: term});
	}
  deleteWard(id: number):Observable<any> {
		return this.http.delete(environment.api_base_url + 'wards/delete/'+id);
	}
}
