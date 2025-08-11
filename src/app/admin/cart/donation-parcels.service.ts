import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';
// import { Donations } from './donation-parcels';

@Injectable({
  providedIn: 'root'
})
export class DonationParcelsService {
  
  constructor(private http:HttpClient) { }
  
  addDonationItem(donationData: any):Observable<any> {
    //console.log(donationData);
    return this.http.post(environment.api_base_url + 'donation-parcel/add', donationData);
  }

  checkitemParcel(id: number,donationData: any):Observable<any> {
    //console.log(donationData);
    return this.http.post(environment.api_base_url + 'donation-parcel/checkitem/'+id, donationData);
  }
  
  editDonationItem(id: number): Observable<any> {
	  return this.http.get(environment.api_base_url + 'donation-parcel/edit/'+id);
  }

  updateDonationItem(id: number, donationData: any):Observable<any> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type':  'application/json'
      })
    };
    return this.http.post(environment.api_base_url + 'donation-parcel/update/'+id, donationData, httpOptions);
  }

  changeDonationStatus(id: number, status: number, formData: any):Observable<any> {
    return this.http.post(environment.api_base_url + 'donation-parcel/status/'+id+'/'+status, formData);
  }

  listDonationItem(term:string, page:number, receiver_id=''){
    return this.http.post(environment.api_base_url + 'donation-parcel?page='+page, {term: term, receiver_id: receiver_id});
  }

  deleteDonationItem(id: number, stock_restore: number):Observable<any> {
    return this.http.delete(environment.api_base_url + 'donation-parcel/delete/'+id+'/'+stock_restore);
  }

  listReceivers(): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/options');
  }
  
  listItems(): Observable<any> {
	return this.http.get(environment.api_base_url+'item/options');
  }

  /* Get items by category */
  listItemsByCategoryId(category_id): Observable<any> {
    return this.http.get(environment.api_base_url+'item/products/'+category_id);
    }

  listUnits(): Observable<any> {
	return this.http.get(environment.api_base_url + 'unit');
  }
	
  listCategories(id): Observable<any> {
	 return this.http.get(environment.api_base_url+'category/options/'+id);
  }

  listAllCategories(id): Observable<any> {
    return this.http.get(environment.api_base_url+'category/optionsall/'+id);
   }
  
  getReceiver(id): Observable<any> {
	 return this.http.get(environment.api_base_url+'receiver/edit/'+id);
  }

  getcheckin(id): Observable<any> {
    return this.http.get(environment.api_base_url+'receiver-check-in/'+id);
   }
  
  getItem(value:any, type:any, patch:boolean): Observable<any> {  
	if(type == 'barcode'){
		return this.http.get(environment.api_base_url+'item/barcode/'+value);
	} else if( type == 'id' && patch == false ){
		return this.http.get(environment.api_base_url+'item/id/'+value);
	} else {
		return this.http.get(environment.api_base_url+'item/edit/'+value);
	}
  }
  
  addItem(donationItemData: any): Observable<any> {
	return this.http.post(environment.api_base_url+'donation-parcel/donate-item', donationItemData);
  }
  
  printDonationInvoice(donationID: number, BagQty:any = ''): Observable<any> {
  	let Bags:any = '';
  	if(BagQty !== '' && BagQty > 0){
		Bags = '?bags='+BagQty;
	}
	return this.http.get(environment.api_base_url+'donation-parcel/print/'+donationID+Bags);
  }
  
  getAllParcels(): Observable<any> {
	 return this.http.get(environment.api_base_url+'parcel/options');
  }
   getParcel(id): Observable<any> {
	return this.http.get(environment.api_base_url+'parcel/edit/'+id);
  } 
  
}
