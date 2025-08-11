import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';
import { Items } from './items';

@Injectable({
  providedIn: 'root'
})
export class ItemsService {
  
	constructor(private http:HttpClient) { }

	addItem(itemData: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'item/add', itemData);
	}
	
	addItemPopup(itemData: any):Observable<any> {
		let id = itemData.get('id');
		if( id == '' ){
			return this.http.post(environment.api_base_url + 'item/add', itemData);
		}else{
			return this.http.post(environment.api_base_url + 'item/update/'+id, itemData);
		}
	}
	addStock(stockData: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'stock/single-item', stockData);
	}
	
	editItem(id: number): Observable<any> {
	  return this.http.get(environment.api_base_url + 'item/edit/'+id);
	}

	updateItem(id: number, itemData: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'item/update/'+id, itemData);
	}

	listItem(term:string, page:number){
		return this.http.post(environment.api_base_url + 'item?page='+page, {term: term});
	}
	
	getAllItems(): Observable<any> {
		return this.http.get(environment.api_base_url+'item/options');
	}
	
	deleteItem(id: number):Observable<any> {
	return this.http.delete(environment.api_base_url + 'item/delete/'+id);
	}

	listCategories(id): Observable<any> {
		return this.http.get(environment.api_base_url+'category/options/'+id);
	}
	listDonors(): Observable<any> {
		return this.http.get(environment.api_base_url+'donor/options');
	}
	listUnits(): Observable<any> {
		return this.http.get(environment.api_base_url + 'unit');
	}
	
	searchItembyBarcode(barcode:any): Observable<any> {
		return this.http.get(environment.api_base_url+'item/barcode/'+barcode);
	}
	searchItembyBarcodeNew(barcode:any): Observable<any> {
		return this.http.get(environment.api_base_url+'item/barcodeNew/'+barcode);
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
	
	addCategory(categoryData: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'category/add', categoryData);
	}
}
