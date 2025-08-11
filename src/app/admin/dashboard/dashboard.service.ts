import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  
  constructor(private http:HttpClient) { }
  
  getDashboardStatistics(date_range: any, type: any):Observable<any> {
      let formData = new FormData();
      formData.append("date_range", JSON.stringify(date_range));
      if( type != "" ) formData.append("type", type);
      return this.http.post(environment.api_base_url+'dashboard', formData);
  }
 
  
}