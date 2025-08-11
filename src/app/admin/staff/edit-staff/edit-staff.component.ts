import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { StaffService } from '../staff.service';
import { ukTelephoneValidator, ukPostcodeValidator } from '../../../shared/custom-validators';
import { Select2OptionData } from 'ng2-select2';
import { Staff } from '../staff';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-edit-staff',
  templateUrl: './edit-staff.component.html',
  styleUrls: ['./edit-staff.component.css']
})
export class EditStaffComponent implements OnInit {
  title = 'Update Staff';
  editStaffForm: FormGroup;
  staff: Staff;
  response:any;
  error: boolean;
  constructor(private titleService: Title, private route: ActivatedRoute, private router: Router, private authService: AuthenticationService, private formBuilder: FormBuilder, private staffService: StaffService) { }

  ngOnInit() {
	$('#loader').show();
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
    this.validateStaffForm();
    let id = this.route.snapshot.params['id'];
    this.staffService.editStaff(id).subscribe(
      data => {
        this.staff = data;
        this.editStaffForm.patchValue(this.staff);
		$('#loader').hide();
      }
    )
  }

  get fbc() { return this.editStaffForm.controls; }
  
  validateStaffForm():void{
	  this.editStaffForm = this.formBuilder.group({
		 first_name: ['', [Validators.required]], 
		 last_name: ['', [Validators.required]], 
		 email: ['', [Validators.required, Validators.email]], 
		 //phone: ['', [Validators.required, ukTelephoneValidator]], 
		 phone: ['', [Validators.required]], 
		 line1: ['', [Validators.required]],
		 line2: ['', ''], 
		 postcode: ['', [Validators.required, ukPostcodeValidator]],
		 city: ['', [Validators.required]],
		 type: ['', [Validators.required]],
	  });
  }

  onSubmit(editStaffForm:Staff){
    if (this.editStaffForm.invalid) { return; }
	$('#loader').show();
    let id = this.route.snapshot.params['id'];
    let staffData = this.editStaffForm.value;
    this.staffService.updateStaff(id, staffData).subscribe(
		response => {
			if( response.success ){
				this.error = false;
				_notificaiton("success", response.message);
				this.router.navigate(['/admin/staff']);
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