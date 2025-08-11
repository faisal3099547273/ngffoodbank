import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class StockService {

  page: number;
  constructor(private http:HttpClient) { }
  
  addStock(stockData: any):Observable<any> {
    return this.http.post(environment.api_base_url + 'stock/add', stockData);
  }
  
  editStock(id: number): Observable<any> {
	  return this.http.get(environment.api_base_url + 'stock/edit/'+id);
  }

  updateStock(id: number, stockData: any):Observable<any> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type':  'application/json'
      })
    };
    return this.http.post(environment.api_base_url + 'stock/update/'+id, stockData, httpOptions);
  }

  listStock(term:string, page:number){
    return this.http.post(environment.api_base_url + 'stock?page='+page, {term: term});
  }

  deleteStock(id: number, delete_stock: number):Observable<any> {
      return this.http.delete(environment.api_base_url + 'stock/delete/'+id+'/'+delete_stock);
  }
  
  addItem(stockItemData: any): Observable<any> {
	return this.http.post(environment.api_base_url+'donation/donate-item', stockItemData);
  }
  
  printStockInvoice(stockID: number): Observable<any> {
      return this.http.get(environment.api_base_url+'stock/print/'+stockID);
  }
  
  getStockSources(){
    return this.http.get(environment.api_base_url + 'stock/sources');
  }
}
