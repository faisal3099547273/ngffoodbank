import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';
import { Companies } from './companies';

@Injectable({
  providedIn: 'root'
})
export class CompaniesService {

  
  constructor(private http:HttpClient) { }
  
  addCompany(companyData: any):Observable<any> {
    //console.log(companyData);
    return this.http.post(environment.api_base_url + 'company/add', companyData);
  }
  
  editCompany(id: number): Observable<any> {
	  return this.http.get(environment.api_base_url+'company/edit/'+id);
  }

  updateCompany(id: number, companyData: any):Observable<any> {
    //console.log(companyData);
	return this.http.post(environment.api_base_url + 'company/update/'+id, companyData);
  }

  listCompany(term:string, page:number){
    return this.http.post(environment.api_base_url+'company?page='+page, {term: term});
  }

  deleteCompany(id: number):Observable<any> {
    return this.http.delete(environment.api_base_url + 'company/delete/'+id);
  }

}
