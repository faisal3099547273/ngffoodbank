import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  
  constructor(private http:HttpClient) { }
  
  getSetting() {
	  return this.http.get(environment.api_base_url + 'setting');
  }
  
  updateSetting(settingData: any):Observable<any> {
    return this.http.post(environment.api_base_url + 'setting/update', settingData);
  }

}
