import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReportsService {
  
  constructor(private http:HttpClient) { }
  
  listModuleData(searchData:any, page:number, module) {
	  return this.http.post(environment.api_base_url +module+'?page='+page, searchData);
  }

	searchModuleData(searchData:any, page:number, module){
		return this.http.post(environment.api_base_url + module+'?page=0',  searchData);
	}

	exportModuleData(searchData:any, module){
		searchData.set('export', 1);
		return this.http.post(environment.api_base_url + module+'/export-csv', searchData);
	}  
  
	listCategories(id): Observable<any> {
		return this.http.get(environment.api_base_url+'category/options/'+id);
	}
	listAllModuleDataOptions(module): Observable<any> {
		return this.http.get(environment.api_base_url+module+'/options');
	}

	listAllModuleData(module): Observable<any> {
		return this.http.get(environment.api_base_url +module);
	}
  
  
  
}
