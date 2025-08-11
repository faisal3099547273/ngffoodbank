import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { UsersService } from '../users.service';
import { Select2OptionData } from 'ng2-select2';
import { Users } from '../users';
import { passwordMatchValidator, usernameValidator } from '../../../shared/custom-validators';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-edit-user',
  templateUrl: './edit-user.component.html',
  styleUrls: ['./edit-user.component.css']
})
export class EditUserComponent implements OnInit {
  title = 'Update User';
  editUserForm: FormGroup;
  user: any = {};
  roles: [];
  response:any;
  error: boolean;
  constructor(private titleService: Title, private route: ActivatedRoute, private router: Router, private authService: AuthenticationService, private formBuilder: FormBuilder, private userService: UsersService) { }

  ngOnInit() {
  	$('#loader').show(); 
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
    let id = this.route.snapshot.params['id'];
	this.validateUserForm();
    this.userService.editUser(id).subscribe(
      data => {
		this.user = data;  
		this.editUserForm.patchValue({
			user_role_id: this.user.user_role_id, 
			username: this.user.username, 
			status: this.user.status, 
		});
		$('#loader').hide(); 
      }
    );
	
	this.userService.listUserRoles().subscribe(
      data => {
        this.roles = data;
		$('#loader').hide();
      }
    )
  }

  get fbc() { return this.editUserForm.controls; }
  
  validateUserForm():void{
	  this.editUserForm = this.formBuilder.group({
		 user_role_id: ['', [Validators.required]], 
		 username: ['', [Validators.required, usernameValidator, Validators.minLength(2)]], 
		 password: ['', [Validators.minLength(6)]], 
		 confirm_password: [''],
		 status: ['', [Validators.required]],
	  }, {validator: passwordMatchValidator});
  }

  onSubmit(editUserForm:Users){
    if (this.editUserForm.invalid) { return; }
	$('#loader').show();
    let id = this.route.snapshot.params['id'];
    let userData = this.editUserForm.value;
    this.userService.updateUser(id, userData).subscribe(
		response => {
			if( response.success ){
				this.error = false;
				_notificaiton("success", response.message);
				this.router.navigate(['/admin/users']);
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

  
  public selectedValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.value});
  }
 

}