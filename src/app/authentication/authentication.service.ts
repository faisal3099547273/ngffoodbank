import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import {Observable} from 'rxjs';
import { Router } from '@angular/router';
import { JwtHelperService } from "@auth0/angular-jwt";
import { Login } from './login/login';

@Injectable({
  providedIn: 'root'
})

export class AuthenticationService {
	decodedToken: any = null;
  	web_settings = {
      id: "",
      address: "",
      company_name: "",
      deleted_at: "",
      email: "",
      logo: "",
      phone: "",
      status: "",
      package: "Full",
      max_referral_service_limit: "1",
      default_referral_service_limit: "1",
      max_parcel_recevied: "",
	  deliveryType: "",
      receiver_form: "",
      schedule_type: "0",
	schedule_package_type: "none",
      review_date: "",
	  shourt_field: "1"
    }
	Packages = {
		"Schedule":['dashboard::total_volunteers', 'dashboard::total_receivers', 'dashboard::total_referrals', 'dashboard::total_users', 'dashboard::donated_parcels_chart', 'dashboard::total_employees', 'receiver_management', 'staff_management', 'referrer_management', 'donation_parcel_management',  'delivery_schedule_management', 'settings', 'report_management::receiver_report', 'report_management::referrer_report', 'report_management::user_report', 'report_management::donated_parcel_report', 'notifications', 'user_management', 'role_capabilities'],		
		"Referral":['dashboard::total_receivers', 'dashboard::total_referrals', 'dashboard::total_users', 'dashboard::total_employees', 'dashboard::donated_parcels_chart','receiver_management', 'staff_management', 'referrer_management', 'donation_parcel_management', 'settings', 'report_management::receiver_report', 'report_management::referrer_report', 'report_management::user_report', 'report_management::donated_parcel_report', 'notifications', 'user_management', 'role_capabilities']
	};
	helper:any;
	
	constructor(private router: Router, private http:HttpClient) { this.helper = new JwtHelperService(); this.initDefaultSettings(); }
  
  	initDefaultSettings(){
		let token = this.getToken();
	  if( !token ) return false;
	  const decodedToken = this.helper.decodeToken(token);
	  this.decodedToken = decodedToken;
	  this.web_settings = decodedToken.settings;
	}
  
	getUsername(){
		return this.decodedToken.first_name;	
	}
	getRoleID(){
		return this.decodedToken.role_id;	
	}
	getUserFullname(){
		return this.decodedToken.first_name+' '+this.decodedToken.last_name;	
	}
	getUserPhone(){
		return this.decodedToken.phone;	
	}
	generatePageTitle( title ){
		let response = title;
		if( this.web_settings.company_name != ""){
			response = title +' | '+ this.web_settings.company_name;
		}
		return response;	
	}
	
	getWebSetting(attr){
		let response = '';
		switch( attr ){
			case "logo":
				response = (this.web_settings.logo!="")?environment.assets_base_url+this.web_settings.logo:'';
				break;
			case "company_name":
				response = this.web_settings.company_name;
				break;
			case "package":
				response = this.web_settings.package;
				break;
			case "max_referral_service_limit":
				response = this.web_settings.max_referral_service_limit;
				break;
			case "default_referral_service_limit":
			response = this.web_settings.default_referral_service_limit;
			break;
			case "max_parcel_recevied":

				response = this.web_settings.max_parcel_recevied;
				break;	
			case "deliveryType":
				response = this.web_settings.deliveryType;
				break;
			case "receiver_removed_fields":
				response = this.web_settings.receiver_form;
				break;
			case "schedule_type":
				response = this.web_settings.schedule_type;
				break;
				case "review_date":
					response = this.web_settings.review_date;
					break;
				case "schedule_package_type":
					response = this.web_settings.schedule_package_type;
				break;
				case "shourt_field":
					response = this.web_settings.shourt_field;
				break;
		}
		return response;
	}
  	
	getToken(){
	  return localStorage.getItem('_token');
	}
  
	setToken( data ){
	  localStorage.setItem('_token', data.token);
	  this.redirectUserToDashboard();
	}
  
  	redirectUserToDashboard(){
		this.initDefaultSettings();
		if( !this.decodedToken ) return false;
		if( this.decodedToken.role_id !== 5 ){
			this.router.navigate(['/admin']);
		}else{
			this.router.navigate(['/referrer']);
		}
	}
  
	loginUser(logindata: Login):Observable<any> {
	  return this.http.post(environment.api_base_url + 'auth/login', logindata);
	}
  
	logoutUser() {
		this.decodedToken = null;
		localStorage.removeItem('ADMIN');
		localStorage.removeItem('_token');
		localStorage.removeItem('CAPABILITIES');
		this.router.navigate(['/login']);
	}
  
	loggedIn(){
		let token  = this.getToken();
		if( !token ) return false;
		//const decodedToken = helper.decodeToken(token );
		//const expirationDate = helper.getTokenExpirationDate(token );
		const isExpired = this.helper.isTokenExpired( token );
		//console.log( decodedToken );
		//console.log( expirationDate );
		//console.log( isExpired );
		return !isExpired;
	}
  
	getCapibilites(){
	  if( !this.decodedToken ) return '';
	  return this.decodedToken.capibilities;
	  
	  /* 
	  let roleID = this.getUserRoleID();
	  return this.http.get(environment.api_base_url + 'role/edit/'+ roleID).subscribe((response:any) => {
          if( response.capabilities ){
              localStorage.setItem('CAPABILITIES', JSON.stringify(response.capabilities));
          }
      }); */
	}
  
	hasPermission( capability ) {
		var capabilities = capability.split("::");  
		var role_capabilities = this.getCapibilites();
		if( role_capabilities == '*' && capability == 'company_management' ) return true;
		var Package = this.hasPackagePermission(capability);
		if(capabilities == 'item_management'){
			return true;
		}

		if(capabilities == 'category_management'){
			return true;
		}
		
		if(Package == false){
			return false;
		}
		if( role_capabilities == '*' ) return true;
		role_capabilities = JSON.parse(role_capabilities);
		var response = false;
		if( role_capabilities.hasOwnProperty(capabilities[0]) ){
			if( capabilities.length > 1 ){
				if( role_capabilities[capabilities[0]].indexOf( capabilities[1] ) >= 0 ){
					response = true;
				}
			}else{
				response = true;
			}
		}
		return response;
	}
	
	hasPackagePermission(module, type = '') {		
		var response = false;
		var moduleArray = module.split("::"); 
		var package_name = this.getWebSetting("package");
		if(package_name == 'Full'){
			response = true;
		}else{
			var Package = this.Packages[package_name];			
			var parentElement = Package.filter(s => s.includes(moduleArray[0]+'::'));
			if((parentElement.length > 0 && moduleArray[1] == undefined) || Package.includes(module) || Package.includes(moduleArray[0])){
				response = true;
			}
		}
		return response;
	}


	resetPasswordUser(data: any) {
	  return this.http.post(environment.api_base_url + 'reset-password', data);
	}
  
	forgotPasswordUser(data: any){
		return this.http.post(environment.api_base_url + 'forgot-password', data);
	}
	
	validateToken(token){
		return this.http.post(environment.api_base_url + 'validate-reset-token', {'reset_token': token});
	}  
  
	registerReferrer(referrerData: any):Observable<any> {
		//console.log(referrerData);
		return this.http.post(environment.api_base_url + 'auth/register', referrerData);
	}
  
	getCompanySettings(){
		return this.http.get(environment.api_base_url + 'company/settings');
	}

	caseMangmentService(review_date){
		return this.http.get(environment.api_base_url + 'case-management/receiver/'+review_date);

		
	}
  
}
