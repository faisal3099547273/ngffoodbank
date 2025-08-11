import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  
  constructor(private http:HttpClient) { }
  
  getDashboardStatistics(){
      return this.http.get(environment.api_base_url+'referrer/dashboard/statistics');
  }
 
  
}