import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import {Observable} from 'rxjs';
import { environment } from '../../../environments/environment';
import { Receivers } from './receivers';

@Injectable({
  providedIn: 'root'
})
export class ReceiversService {
	constructor(private http:HttpClient) { }
	addReceiver(receiverData: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'receiver/add', receiverData);
	}
	addAction(receiverData: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'case-management-action/add', receiverData);
	}

	updateAction(receiverData: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'case-management-action/update', receiverData);
	}


	editAction(id:any):Observable<any>{
		return this.http.get(environment.api_base_url + 'case-management-action/edit/'+id);
	}

	//ReceiverName
	ReceiverName(id: any):Observable<any> {
		return this.http.get(environment.api_base_url + 'case-management-action/name/'+id);
	}
	StepUp(id: number,date: any):Observable<any> {
		return this.http.get(environment.api_base_url + 'receiver-check-in/stepup/'+id+'/'+date);
	}
	StepDown(id: number,date: any):Observable<any> {
		return this.http.get(environment.api_base_url + 'receiver-check-in/stepdown/'+id+'/'+date);
	}
	CheckinTop(id: number,date: any):Observable<any> {
		return this.http.get(environment.api_base_url + 'receiver-check-in/top/'+id+'/'+date);
	}
	CheckinBottom(id: number,date: any):Observable<any> {
		return this.http.get(environment.api_base_url + 'receiver-check-in/bottom/'+id+'/'+date);
	}
	CheckinCount(date: any):Observable<any> {
		return this.http.get(environment.api_base_url + 'receiver-check-in/count/'+date);
	}
	checkInStatus(id: number,status: number):Observable<any> {
		return this.http.get(environment.api_base_url + 'receiver-check-in/status/'+id+'/'+status);
	}
	deleteCheckin(id: number):Observable<any> {
		return this.http.delete(environment.api_base_url + 'receiver-check-in/delete/'+id);
	}
	ViewReceiver(id: any): Observable<any> {
		return this.http.get(environment.api_base_url+'case-management-action/view/'+id);
	}
	receiverSchedule(id: number): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/scheduled/'+id);
	}
	updateReceiver(id: number, receiverData: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'receiver/update/'+id, receiverData);
	}
	listReceiver(term:string,id, page:number){
		return this.http.post(environment.api_base_url+'case-management-action/data/'+id+'?page='+page, {term: term});
	}
	// Receiver(id:any){
	// 	return this.http.post(environment.api_base_url+'case-management-action/id/'+id);
	// }
	listReceivers(): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/options');
	}
	deleteReceiver(id: number):Observable<any> {
		return this.http.delete(environment.api_base_url + 'receiver/delete/'+id);
	}
	listReferrers(): Observable<any> {
		return this.http.get(environment.api_base_url+'referrer/options');
	}

	receiverID(): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/id');
	}
	getID(): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/get/id');
	}
	listWards(): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/wards');
	}
	listLocations(): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/locations');
	}

	addReferrer(referrerData: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'receiver/add-referrer', referrerData);
	}	
	updateReceiverStatus(id: number, fd: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'receiver/update/status/'+id, fd);
	}	
	deleteReferral(id: number):Observable<any> {
		return this.http.delete(environment.api_base_url + 'receiver/delete-referral/'+id);
	}
	updateReferralStatus(id: number, referrer_id: number, receiver_id: number, fd: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'receiver/referral-status/'+receiver_id+'/'+referrer_id+'/'+id, fd);
	}	
}
