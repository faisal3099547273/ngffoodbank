import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';
import { Users } from './users';

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  
  constructor(private http:HttpClient) { }
  
  addUser(userData: any):Observable<any> {
    //console.log(userData);
    return this.http.post(environment.api_base_url + 'user/add', userData);
  }
  
  editUser(id: number): Observable<any> {
	  return this.http.get(environment.api_base_url + 'user/edit/'+id);
  }

  updateUser(id: number, userData: Users):Observable<any> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type':  'application/json'
      })
    };
    return this.http.post(environment.api_base_url + 'user/update/'+id, userData, httpOptions);
  }

  listUser(term:string, page:number){
    return this.http.post(environment.api_base_url + 'user?page='+page, {term: term});
  }

  deleteUser(id: number):Observable<any> {
    return this.http.delete(environment.api_base_url + 'user/delete/'+id);
  }

  listUserRoles(): Observable<any> {
	return this.http.get(environment.api_base_url + 'role');
  }

  listStaffEmployees(employee_type:string): Observable<any> {
	return this.http.get(environment.api_base_url + 'staff/list/user/account/'+employee_type);
  }

  changeUserPassword(userData: Users):Observable<any> {
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type':  'application/json'
      })
    };
    return this.http.post(environment.api_base_url + 'user/change-password', userData, httpOptions);
  }


}
