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
	Checkin(receiverData: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'receiver-check-in/check', receiverData);
	}
	CheckPaymentDetails(receiverData: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'receiver-check-in/check-paymentdetails', receiverData);
	}
//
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
	editReceiver(id: any): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver-check-in/detail/'+id);
	}
	receiverSchedule(id: number): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/scheduled/'+id);
	}
	updateReceiver(id: number, receiverData: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'receiver/update/'+id, receiverData);
	}
	listReceiver(term:string, page:number,status:any){
		return this.http.post(environment.api_base_url+'receiver-check-in?page='+page, {term: term,status: status});
	}
	listReceivers(): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/options');
	}
	deleteReceiver(id: number):Observable<any> {
		return this.http.delete(environment.api_base_url + 'receiver/delete/'+id);
	}
	listReferrers(): Observable<any> {
		return this.http.get(environment.api_base_url+'referrer/options');
	}

	listReceiverName(): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/get/id');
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
	
	addAction(receiverData: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'case-management-action/add', receiverData);
	}

	caseMangmentService(case_id){
		return this.http.get(environment.api_base_url + 'case-management/case/'+case_id);

	}
}
