import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { DonorsService } from '../donors.service';
import { Select2OptionData } from 'ng2-select2';
import { Donors } from '../donors';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { ukTelephoneValidator, ukPostcodeValidator } from '../../../shared/custom-validators';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-add-donor',
  templateUrl: './add-donor.component.html',
  styleUrls: ['./add-donor.component.css']
})
export class AddDonorComponent implements OnInit {
  title = 'Add Donor';
  addDonorForm: FormGroup;
  error:boolean = false;
  error_message:string = "";
  response:any = [];
  imageURL: string = "/assets/images/user.png";
  fileToUpload: File = null;
  constructor(private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder:FormBuilder, private donorsService:DonorsService) { }

  ngOnInit() {
	$('#loader').show();
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
	this.validateAddDonorForm();
	$('#loader').hide();
  }
  
  get fbc() { return this.addDonorForm.controls; }
  
  validateAddDonorForm():void{
	  this.addDonorForm = this.formBuilder.group({
		 first_name: ['', [Validators.required]], 
		 last_name: ['', [Validators.required]], 
		 //phone: ['', [Validators.required, ukTelephoneValidator]], 
		 phone: ['', [Validators.required]], 
		 email: ['', [Validators.required, Validators.email]], 
		 line1: ['', [Validators.required]], 
		 line2: [''], 
		 postcode: ['', [Validators.required, ukPostcodeValidator]], 
		 city: ['', [Validators.required]], 
		 entity_type: ['individual', [Validators.required]],
		 organization: [''],
		 submit_continue: [''],
	  });
  }
  
  onSubmit(addDonorForm:Donors, submit_continue:number){
	  if (this.addDonorForm.invalid) { return; }
	  $('#loader').show();
	  const formData = new FormData();
      Object.entries(this.addDonorForm.value).forEach(
        ([key, value]: any[]) => {
          formData.set(key, value);
        }
      );	
	  
	  this.donorsService.addDonor(formData).subscribe(
		response => {
			//console.log( response );
			if( response.success ){
				this.error = false;
				if( submit_continue == 1 ){
					this.router.navigate(['/admin/donations/add/'+response.donor_id]);
				}else{
					this.router.navigate(['/admin/donors']);
				}
				_notificaiton("success", response.message);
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
  
  donor_type( type:string ){
	  if( type == 'company' ){
		  $('.organization-container').removeClass('d-none');
		  this.addDonorForm.get('organization').setValidators([Validators.required]);
	  }else{
		  this.addDonorForm.get('organization').setValidators(null);
		  $('.organization-container').addClass('d-none');
	  }
	  this.addDonorForm.get('organization').updateValueAndValidity();
  }
  
  public selectedValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.value});
  }
 
}