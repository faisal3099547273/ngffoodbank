import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';
import { Categories } from './categories';

@Injectable({
  providedIn: 'root'
})
export class CategoriesService {
  
  constructor(private http:HttpClient) { }
  
  addCategory(categoryData: any):Observable<any> {
    //console.log(categoryData);
    return this.http.post(environment.api_base_url + 'category/add', categoryData);
  }
  
  editCategory(id: number): Observable<any> {
	  return this.http.get(environment.api_base_url + 'category/edit/'+id);
  }

  updateCategory(id: number, categoryData: Categories):Observable<any> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type':  'application/json'
      })
    };
    return this.http.post(environment.api_base_url + 'category/update/'+id, categoryData, httpOptions);
  }

  listCategory(term:string, page:number){
    return this.http.post(environment.api_base_url + 'category?page='+page, {term: term});
  }

  deleteCategory(id: number):Observable<any> {
    return this.http.delete(environment.api_base_url + 'category/delete/'+id);
  }

  listAllCategories(id: number): Observable<any> {
		return this.http.get(environment.api_base_url+'category/options/'+id);
  }


}
