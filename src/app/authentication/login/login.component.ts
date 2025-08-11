import { Component, OnInit, Renderer2  } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { AuthenticationService } from '../authentication.service';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Login } from './login';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  currentYear: number;
  title = 'Login';
  loginForm: FormGroup;
  error:boolean = false;
  error_message:string = "";
  logo_src = "";
  company_settings:any = [];
  constructor(private titleService: Title, private meta: Meta, private renderer: Renderer2, private formBuilder:FormBuilder, private authenticationService:AuthenticationService, private router: Router) { 
	if( this.authenticationService.loggedIn() ){
		this.authenticationService.redirectUserToDashboard();
		return;
	}
  }


  ngOnInit() {
	this.currentYear = new Date().getFullYear();
	$('#loader').show(); 
	this.authenticationService.getCompanySettings().subscribe(
	res => {
		this.company_settings = res;
		this.title = 'Login | ' +this.company_settings.company_name;
		this.logo_src = (this.company_settings.logo!="")?environment.assets_base_url+this.company_settings.logo:"";
		this.titleService.setTitle(this.title);
		$('#loader').hide(); 
	});
	this.meta.addTags([
		{name: 'author', content: 'Intelicle'},
		{name: 'robots', content: 'index, follow'}
	]);
	this.validateLoginForm();
  }
  
  validateLoginForm():void{
	  this.loginForm = this.formBuilder.group({
		 username: ['', [Validators.required]], 
		 password: ['', [Validators.required]], 
	  });
  }
  
  onSubmit(loginForm:Login){
	  if (this.loginForm.invalid) { return; }
	  $('#loader').show(); 
	  let loginData = this.loginForm.value;
	  this.authenticationService.loginUser(loginData).subscribe(
		res => {
			this.error = false;
			this.authenticationService.setToken( res );
			$('#loader').hide(); 
		},
		err => {
			this.error = true;
			if( err instanceof HttpErrorResponse ){
				if( err.status == 401 ){
					_notificaiton('error', 'You are unauthorize user to access this software.');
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
