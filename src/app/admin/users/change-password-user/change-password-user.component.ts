import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { UsersService } from '../users.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { Users } from '../users';
import { passwordMatchValidator } from '../../../shared/custom-validators';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-change-password-user',
  templateUrl: './change-password-user.component.html',
  styleUrls: ['./change-password-user.component.css']
})
export class ChangePasswordUserComponent implements OnInit {
  title = 'Change Password';
  changePasswordUserForm: FormGroup;
  response:any;
  error: boolean;
  constructor(private titleService: Title, private authService: AuthenticationService, private route: ActivatedRoute, private router: Router, private formBuilder: FormBuilder, private userService: UsersService) { }

  ngOnInit() {
	$("#loader").show();
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
	this.validateUserForm();
	$("#loader").hide();
  }

  get fbc() { return this.changePasswordUserForm.controls; }
  
  validateUserForm():void{
	  this.changePasswordUserForm = this.formBuilder.group({
		 current_password: ['', [Validators.required]], 
		 password: ['', [Validators.required]], 
		 confirm_password: ['', [Validators.required]],
	  }, {validator: passwordMatchValidator});
  }

  onSubmit(changePasswordUserForm:any){
    if (this.changePasswordUserForm.invalid) { return; }
	$('#loader').show();
    let userData = this.changePasswordUserForm.value;
    this.userService.changeUserPassword(userData).subscribe(
		response => {
			if( response.success ){
				this.error = false;
				_notificaiton("success", response.message);
				this.authService.logoutUser();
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
