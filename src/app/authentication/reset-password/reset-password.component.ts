import { Component, OnInit, Renderer2  } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthenticationService } from '../authentication.service';
import { HttpErrorResponse } from '@angular/common/http';
import { passwordMatchValidator } from '../../shared/custom-validators';
import { environment } from '../../../environments/environment';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css']
})
export class ResetPasswordComponent implements OnInit {
  token_error:boolean = false;
  token_error_message:string = "";
  title = '';
  resetPasswordForm: FormGroup;
  error:boolean = false;
  error_message:string = "";
  response:any = [];
  token:string = "";
  logo_src = "";
  company_settings:any = [];
  constructor(private route: ActivatedRoute, private titleService: Title, private meta: Meta, private renderer: Renderer2, private formBuilder:FormBuilder, private authenticationService:AuthenticationService, private router: Router) { }

  ngOnInit() {
  $("#loader").show();
	this.authenticationService.getCompanySettings().subscribe(
	res => {
		this.company_settings = res;
		this.title = this.company_settings.company_name+ ' | Reset Password';
		this.logo_src = (this.company_settings.logo!="")?environment.assets_base_url+this.company_settings.logo:"";
		this.titleService.setTitle(this.title);
		$('#loader').hide(); 
	});
	this.token = this.route.snapshot.params['token'];
	  this.authenticationService.validateToken(this.token).subscribe(
		data => {
			this.response = data
			if( this.response.success == false){
				this.token_error = true;
				this.token_error_message = this.response.message;
			}
  			$("#loader").hide();
		});
	this.validateResetPasswordForm();
	this.titleService.setTitle(this.title);
	 this.meta.addTags([
		{name: 'author', content: 'Intelicle'},
		{name: 'robots', content: 'index, follow'}
	 ]); 
  }
  
  validateResetPasswordForm():void{
	  this.resetPasswordForm = this.formBuilder.group({
		 password: ['', [Validators.required, Validators.minLength(6)]], 
		 confirm_password: ['', [Validators.required]],
	  }, {validator: passwordMatchValidator});
  }
  
  get fbc() { return this.resetPasswordForm.controls; }
  
  onSubmit(resetPasswordForm:any){
	  if (this.resetPasswordForm.invalid) { return; }
	  $('#loader').show(); 
	  var resetPasswordData = this.resetPasswordForm.value;
	  resetPasswordData.reset_token = this.token;
	  this.authenticationService.resetPasswordUser(resetPasswordData).subscribe(
		res => {
			this.response = res;
			this.error = false;
			if(this.response.success == true){
				this.error = false;
				_notificaiton('success', this.response.message);
				this.authenticationService.logoutUser();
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
					_notificaiton('error', 'Invalid Username/Password');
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
