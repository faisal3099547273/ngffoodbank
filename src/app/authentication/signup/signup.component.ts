import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { AuthenticationService } from '../authentication.service';
import { ukTelephoneValidator } from '../../shared/custom-validators';
import { Select2OptionData } from 'ng2-select2';
import { Referrers } from '../../admin/referrers/referrers';
import { passwordMatchValidator } from '../../shared/custom-validators';
import { environment } from '../../../environments/environment';
import { AbstractControl } from '@angular/forms';
function agreeToTermsValidator(control: AbstractControl): { [key: string]: boolean } | null {
	if (!control.value) {
	  return { 'agreeToTerms': true };
	}
	return null;
  }
  
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent implements OnInit {

  title = '';
  registrationForm: FormGroup;
  error:boolean = false;
  error_message:string = "";
  logo_src = "";
  company_settings:any = [];
  isModalOpen = false;
  constructor(private titleService: Title, private formBuilder:FormBuilder, private authenticationService:AuthenticationService, private router: Router) { 
	if( this.authenticationService.loggedIn() ){
		this.authenticationService.redirectUserToDashboard();
		return;
	}
  }
  
  toggleTermsModal() {
	this.isModalOpen = !this.isModalOpen;
	console.log("Modal state:", this.isModalOpen);
  }
  
  ngOnInit() {
	$('#loader').show(); 
	this.authenticationService.getCompanySettings().subscribe(
	res => {
		this.company_settings = res;
		this.title = this.company_settings.company_name+ ' | Signup as Referrer';
		this.logo_src = (this.company_settings.logo!="")?environment.assets_base_url+this.company_settings.logo:"";
		this.titleService.setTitle(this.title);
		$('#loader').hide(); 
	});
      this.validateRegistrationForm();
  }
  
  get fbc() { return this.registrationForm.controls; }
  
  validateRegistrationForm():void{
	  this.registrationForm = this.formBuilder.group({
          first_name: ['', [Validators.required]], 
          last_name: ['', [Validators.required]], 
          organization: ['', [Validators.required]],
          organization_type: ['', [Validators.required]],
          phone: ['', [Validators.required, ukTelephoneValidator]], 
          email: ['', [Validators.required, Validators.email]], 
		  password: ['', [Validators.required, Validators.minLength(6)]], 
		  confirm_password: ['', [Validators.required]],
		  agreeToTerms: [false, [agreeToTermsValidator]],
	  }, {validator: passwordMatchValidator});
  }
  
  onSubmit(registrationForm:Referrers){
	  if (this.registrationForm.invalid) { return; }
	  $('#loader').show(); 
	  const formData = new FormData();
      Object.entries(this.registrationForm.value).forEach(
        ([key, value]: any[]) => {
          formData.set(key, value);
        }
      );	
	//   formData.set('agree_to_terms', this.agreeToTerms.toString());

      this.authenticationService.registerReferrer(formData).subscribe(
		response => {
			if( response.success ){
				this.error = false;
				_notificaiton("success", response.message);
				this.router.navigate(['../login']);
			}else{
				this.error = true;
				_notificaiton("error", response.message);
			}
			$('#loader').hide();
		},
		err => {
			this.error = true;
			$('#loader').hide();
			if( err instanceof HttpErrorResponse ){
				if( err.status == 422 ){
					_notificaiton("error", err.error);
				}else{
					_notificaiton("error", err.statusText);
				}
			}
		}
	  );
  }
   
}
