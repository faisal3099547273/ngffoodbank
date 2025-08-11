import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';
import { Donations } from './donations';

@Injectable({
  providedIn: 'root'
})
export class DonationsService {
  page: number;
  constructor(private http:HttpClient) { }
  
  addDonation(donationData: any):Observable<any> {
    //console.log(donationData);
    return this.http.post(environment.api_base_url + 'donation/add', donationData);
  }
  
  editDonation(id: number): Observable<any> {
	  return this.http.get(environment.api_base_url + 'donation/edit/'+id);
  }

  updateDonation(id: number, donationData: any):Observable<any> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type':  'application/json'
      })
    };
    return this.http.post(environment.api_base_url + 'donation/update/'+id, donationData, httpOptions);
  }

  listDonation(term:string, page:number){
    return this.http.post(environment.api_base_url + 'donation?page='+page, {term: term});
  }

  deleteDonation(id: number):Observable<any> {
    return this.http.delete(environment.api_base_url + 'donation/delete/'+id);
  }

  listDonors(): Observable<any> {
		return this.http.get(environment.api_base_url+'donor/options');
  }
  
  getDonor(id: number): Observable<any> {
	 return this.http.get(environment.api_base_url+'donor/edit/'+id);
  }
  
  addItem(donationItemData: any): Observable<any> {
	return this.http.post(environment.api_base_url+'donation/donate-item', donationItemData);
  }
  
  printDonationInvoice(donationID: number): Observable<any> {
	return this.http.get(environment.api_base_url+'donation/print/'+donationID);
  }
  
  addCategory(categoryData: any):Observable<any> {
	return this.http.post(environment.api_base_url + 'category/add', categoryData);
  }
  
}
