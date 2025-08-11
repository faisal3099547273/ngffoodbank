import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { StaffService } from '../staff.service';
import { ukTelephoneValidator, ukPostcodeValidator } from '../../../shared/custom-validators';
import { Select2OptionData } from 'ng2-select2';
import { Staff } from '../staff';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-add-staff',
  templateUrl: './add-staff.component.html',
  styleUrls: ['./add-staff.component.css']
})
export class AddStaffComponent implements OnInit {
  title = 'Add Staff';
  addStaffForm: FormGroup;
  error:boolean = false;
  error_message:string = "";
  response:any = [];
  imageURL: string = "/assets/images/user.png";
  fileToUpload: File = null;
  constructor(private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder:FormBuilder, private staffService:StaffService) { }

  ngOnInit() {
	  this.title = this.authService.generatePageTitle( this.title );
	  this.titleService.setTitle(this.title);
	  this.validateAddStaffForm();
	  $('#loader').hide(); 
  }
  
  get fbc() { return this.addStaffForm.controls; }
  
  validateAddStaffForm():void{
	  this.addStaffForm = this.formBuilder.group({
		 first_name: ['', [Validators.required]], 
		 last_name: ['', [Validators.required]], 
		 email: ['', [Validators.required, Validators.email]], 
		 //phone: ['', [Validators.required, ukTelephoneValidator]], 
		 phone: ['', [Validators.required]], 
		 line1: ['', [Validators.required]],
		 line2: [''], 
		 postcode: ['', [Validators.required, ukPostcodeValidator]],
		 city: ['', [Validators.required]],
		 type: ['employee', [Validators.required]],
	  });
  }

  onSubmit(addStaffForm:Staff, create_account){
	  if (this.addStaffForm.invalid) { return; }
	  $('#loader').show();
	  const formData = new FormData();
      Object.entries(this.addStaffForm.value).forEach(
        ([key, value]: any[]) => {
          formData.set(key, value);
        }
      );	
	  this.staffService.addStaff(formData).subscribe(
		response => {
			if( response.success ){
				this.error = false;
				_notificaiton("success", response.message);
				if( create_account == 1 ){
					let type = this.addStaffForm.value.type;
					console.log(response.data.id+' => '+ response.data.email+ ' => '+type);
					history.pushState({data: {user_type: type, id: response.data.id, username:response.data.email}}, '', '');
					//this.router.navigate(['/admin/users/add']);
					this.router.navigate(['/admin/users/add'], {queryParams: {user_type: type, id: response.data.id, username:response.data.email}} );
					//routerLink="../users/add" [state]="{data: {user_type: 'referrer', id: referrer.person.id, username:referrer.person.email}}"
				}else{
					this.router.navigate(['/admin/staff']);
				}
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