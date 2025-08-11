import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';
import { Parcels } from './parcels';

@Injectable({
  providedIn: 'root'
})
export class ParcelsService {
  
  constructor(private http:HttpClient) { }
  
  addParcel(parcelData: any):Observable<any> {
    return this.http.post(environment.api_base_url + 'parcel/add', parcelData);
  }
  
  editParcel(id: number): Observable<any> {
	  return this.http.get(environment.api_base_url + 'parcel/edit/'+id);
  }

  updateParcel(id: number, parcelData: any):Observable<any> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type':  'application/json'
      })
    };
    return this.http.post(environment.api_base_url + 'parcel/update/'+id, parcelData, httpOptions);
  }

  listParcel(term:string, page:number){
    return this.http.post(environment.api_base_url + 'parcel?page='+page, {term: term});
  }

  deleteParcel(id: number):Observable<any> {
    return this.http.delete(environment.api_base_url + 'parcel/delete/'+id);
  }

  getStock(id): Observable<any> {
	 return this.http.get(environment.api_base_url+'parcel/get-stock-quantity/'+id);
  } 
   
  addItem(parcelItemData: any): Observable<any> {
	return this.http.post(environment.api_base_url+'donation/donate-item', parcelItemData);
  }
	
}
