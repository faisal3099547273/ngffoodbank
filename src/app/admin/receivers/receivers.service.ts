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
	editReceiver(id: number): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/edit/'+id);
	}
	receiverSchedule(id: number): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/scheduled/'+id);
	}
	updateReceiver(id: number, receiverData: any):Observable<any> {
		return this.http.post(environment.api_base_url + 'receiver/update/'+id, receiverData);
	}
	listReceiver(term:string, page:number){
		return this.http.post(environment.api_base_url+'receiver?page='+page, {term: term});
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

	listWards(): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/wards');
	}
	listLocations(): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/locations');
	}

	companyInfo(): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/company/info');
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


	receiverID(): Observable<any> {
		return this.http.get(environment.api_base_url+'receiver/id');
	}
}
