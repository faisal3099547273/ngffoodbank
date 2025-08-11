import { Component, OnInit} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { AuthenticationService } from '../authentication.service';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../environments/environment';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent implements OnInit {
  title = '';
  forgotPasswordForm: FormGroup;
  error:boolean = false;
  error_message:string = "";
  response:any = [];
  logo_src = "";
  company_settings:any = [];
  constructor(private titleService: Title, private formBuilder:FormBuilder, private authenticationService:AuthenticationService, private router: Router) {
	if( this.authenticationService.loggedIn() ){
		this.authenticationService.redirectUserToDashboard();
		return;
	}
  }

  ngOnInit() {
	$('#loader').show(); 
	this.authenticationService.getCompanySettings().subscribe(
	res => {
		this.company_settings = res;
		this.title = this.company_settings.company_name+ ' | Forgot Password';
		this.logo_src = (this.company_settings.logo!="")?environment.assets_base_url+this.company_settings.logo:"";
		this.titleService.setTitle(this.title);
		$('#loader').hide(); 
	});
	this.validateForgotPasswordForm();
  }
  
  validateForgotPasswordForm():void{
	  this.forgotPasswordForm = this.formBuilder.group({
		 email: ['', [Validators.required]], 
	  });
  }
  
  onSubmit(forgotPasswordForm:any){
	  if (this.forgotPasswordForm.invalid) { return; }
	  $('#loader').show(); 
	  let forgotPasswordData = this.forgotPasswordForm.value;
	  this.authenticationService.forgotPasswordUser(forgotPasswordData).subscribe(
		response => {
			this.response = response;
			if(this.response.success == true){
				this.error = false;
				_notificaiton('success', this.response.message);
				this.router.navigate(['/login']);
			} else {
				this.error = true;
				_notificaiton('error', this.response.message);
			}
			$('#loader').hide(); 
		},
		err => {
			this.error = true;
			if( err instanceof HttpErrorResponse ){
				if( err.status == 401 ){
					_notificaiton('error', 'Unauthorize');
				}else if( err.status == 404 ){
					_notificaiton('error', 'Email not found');
				}else if( err.status == 422 ){
					_notificaiton("error", err.error);
				}else{
					_notificaiton("error", err.statusText);
				}
			}
			$('#loader').hide(); 
		}
	  );
  }
  
}
