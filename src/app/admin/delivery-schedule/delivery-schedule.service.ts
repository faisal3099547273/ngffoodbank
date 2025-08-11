import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DeliveryScheduleService {

  constructor(private http:HttpClient) { }
     
	listNSRecords(page:number, deliveryType: any, locationId: any){
		return this.http.post(environment.api_base_url + 'delivery-schedule/need-schedule?page='+page, {'delivery_type' : deliveryType,'location_id' : locationId});
	}
	
	listNSRecord(id:any){
		return this.http.get(environment.api_base_url + 'delivery-schedule/need-schedule-receiver/'+id);
	}
	listRolloverRecords(page:number, deliveryType: any){
		return this.http.post(environment.api_base_url + 'delivery-schedule/rollover?page='+page, {'delivery_type' : deliveryType});
	}
	
	scheduleReceiver(id:number, data: any): Observable<any> {
		return this.http.post(environment.api_base_url+'delivery-schedule/schedule/'+id, data);
	}
	listTodoRecords(page:number, date: any, deliveryType: any,location_id: string): Observable<any> {
		return this.http.post(environment.api_base_url+'delivery-schedule/todo?page='+page, {'schedule_date' : date, 'delivery_type' : deliveryType,'location_id' : location_id});
	}
	exportTodoRecords(page:number, date: any, deliveryType: any): Observable<any> {
		return this.http.post(environment.api_base_url+'delivery-schedule/todo?page='+page, {'schedule_date' : date, 'delivery_type' : deliveryType, 'type':'export'});
	}
	listDeliveredRecords(page:number, date: any, deliveryType: any,locationId: any): Observable<any> {
		return this.http.post(environment.api_base_url+'delivery-schedule/delivered?page='+page, {'schedule_date' : date, 'delivery_type' : deliveryType, 'location_id' : locationId});
	}
	listNDRecords(page:number, date: any, deliveryType: any,locationId: any): Observable<any> {
		return this.http.post(environment.api_base_url+'delivery-schedule/need-delivery?page='+page, {'schedule_date' : date, 'delivery_type' : deliveryType,'location_id' : locationId});
	}
	exportNDRecords(page:number, date: any, deliveryType: any): Observable<any> {
		return this.http.post(environment.api_base_url+'delivery-schedule/need-delivery?page='+page, {'schedule_date' : date, 'delivery_type' : deliveryType, 'type' : 'export'});
	}
	printRecords(module:any = '', printer_type:any = '', date: any, deliveryType: any): Observable<any> {
		return this.http.post(environment.api_base_url+'delivery-schedule/'+module, {'schedule_date' : date, 'delivery_type' : deliveryType, 'print' : true, 'printer_type' : printer_type});
	}
	updateScheduleDate(scheduleID: number){		
		return this.http.get(environment.api_base_url + 'delivery-schedule/rollover/todo/'+scheduleID);
	}

	listScheduleUsers(term:string){
		return this.http.post(environment.api_base_url + 'receiver/list-scheduled', {term: term});
	}

	moveRolloverToNeedDelivery(parcelReceiverID: number){		
		return this.http.get(environment.api_base_url + 'delivery-schedule/rollover/need-delivery/'+parcelReceiverID);
	}
	getReceiverScheduleDate(receiverReferrerID: number){		
		return this.http.get(environment.api_base_url + 'delivery-schedule/scheduled/'+receiverReferrerID);
	}
	addReceiverSchedule(data: any): Observable<any> {
		return this.http.post(environment.api_base_url+'delivery-schedule/schedule/add', data);
	}
	deleteScheduleDate(scheduleId: number):Observable<any> {
		return this.http.delete(environment.api_base_url + 'delivery-schedule/schedule/delete/'+scheduleId);
	}
	getUsers(){		
		return this.http.get(environment.api_base_url + 'user/options');
	}
	assignCarrier(data: any): Observable<any> {
		return this.http.post(environment.api_base_url+'delivery-schedule/assign-parcel-carrier', data);
	}
	listLocations(): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/locations_new');
	}	

}
