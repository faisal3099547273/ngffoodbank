import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { UsersService } from '../users.service';
import { Select2OptionData } from 'ng2-select2';
import { Users } from '../users';
import { passwordMatchValidator, usernameValidator } from '../../../shared/custom-validators';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.css']
})
export class AddUserComponent implements OnInit {
  title = 'Add User';
  addUserForm: FormGroup;
  error:boolean = false;
  response:any = [];
  roles: [];
  employees: Array<Select2OptionData>;
  public startValue: string;
  public selectedEmployeeType: string = '';
  user_id: string = '';
  user_role: number;
  username: string = '';
  user_type: string = '';
  constructor(private titleService: Title, private route: ActivatedRoute, private router: Router, private authService: AuthenticationService, private formBuilder:FormBuilder, private userService: UsersService) { }

  ngOnInit() {
	$('#loader').show();
	this.title = this.authService.generatePageTitle( this.title );	
	this.titleService.setTitle(this.title);
	console.log ( history.state.data );
	let userid = ( history.state.data )?history.state.data.id:'';
	let utype = ( history.state.data )?history.state.data.user_type:'';
	let uname = ( history.state.data )?history.state.data.username:'';
	this.route
      .queryParams
      .subscribe(params => {
		this.user_id = params.id || userid;
        this.username = params.username || uname;
        this.user_type = params.user_type || utype;
    });
	
	if( this.user_type == 'employee' ){
		this.user_role = 3;
	}else if( this.user_type == 'volunteer' ){
		this.user_role = 4;
	}else if( this.user_type == 'referrer' ){
		this.user_role = 5;
	}
	
	this.validateAddUserForm();
	this.userService.listUserRoles().subscribe(
	  data => {
		this.roles = data;
		$('#loader').hide();  
	  }
	)
	
  }
  
  get fbc() { return this.addUserForm.controls; }
  
  validateAddUserForm():void{
	  //console.log( history.state.data );
	  this.addUserForm = this.formBuilder.group({
		 user_type: [ this.user_type, [Validators.required]], 
		 person_id: [this.user_id, [Validators.required]], 
		 user_role_id: [this.user_role, [Validators.required]], 
		 username: [this.username, [Validators.required, usernameValidator, Validators.minLength(2)]], 		 
		 password: ['', [Validators.required, Validators.minLength(6)]], 
		 confirm_password: ['', [Validators.required]],
		 status: [1, [Validators.required]],
	  }, {validator: passwordMatchValidator});
	  
	  //if( history.state.data ){ 
	  if( this.user_type ){ 
		//this.selectedEmployeeType = history.state.data.user_type;
		this.selectedEmployeeType = this.user_type;
		this.load_employee(this.selectedEmployeeType, ''); 
	  }
  }
  
  onSubmit(addUserForm:Users){
	  if (this.addUserForm.invalid) { return; }
	  $('#loader').show();
	  const formData = new FormData();
      Object.entries(this.addUserForm.value).forEach(
        ([key, value]: any[]) => {
          formData.set(key, value);
        }
      );
	  
	  this.userService.addUser(formData).subscribe(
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
	   this.user_id = this.startValue = e.value;
    }
 
    load_employee(employee_type:string, event:any){
	    $('#loader').show();
		let emp_type = (employee_type !=='')?employee_type:event.target.value;
		this.employees = [];
	    this.userService.listStaffEmployees(emp_type).subscribe(
		  data => {
			//alert(this.startValue);
			this.employees = data;
			this.employees.unshift({id: '', text: "---Select Employee---"});
			//if( history.state.data ){ this.startValue = history.state.data.id; }
			if( this.user_id ){ this.startValue = this.user_id; }
			$('#loader').hide();
		  }
		)
    }	
  	
 
}