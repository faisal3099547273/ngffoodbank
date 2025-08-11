import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})

export class ForgotPassService {
  
  constructor(private http:HttpClient) { }
  
  resetPasswordUser(data: any) {
	  return this.http.post(environment.api_base_url + 'reset-password', data);
  }
  
  forgotPasswordUser(data: any){
	 return this.http.post(environment.api_base_url + 'forgot-password', data);
  }
   validateToken(token){
	 return this.http.post(environment.api_base_url + 'validate-reset-token', {'reset_token': token});
  } 

  
}