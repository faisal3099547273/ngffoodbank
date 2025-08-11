import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class NotificationsService {

  notifications_count:any =  0;
  
  constructor(private http:HttpClient) { }
  
  listNotifications(term:string, page:number){
    return this.http.post(environment.api_base_url+'notification?page='+page, {term: term});
  }
  listLatestNotifications(){
    return this.http.post(environment.api_base_url+'notification/latest', {});
  }
  updateStatus(id){
    return this.http.post(environment.api_base_url + 'notification/update-status/'+id, {});
  }

  deleteNotification(id: number) {
  return this.http.delete(environment.api_base_url +`notification/delete/${id}`);
}

deleteMultipleNotifications(ids: number[]) {
  return this.http.post(environment.api_base_url +`notification/bulk-delete`, { ids });
}
 
  
}