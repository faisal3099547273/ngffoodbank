import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { DonorsService } from '../donors.service';
import { Select2OptionData } from 'ng2-select2';
import { ukTelephoneValidator, ukPostcodeValidator } from '../../../shared/custom-validators';
import { Donors } from '../donors';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-edit-donor',
  templateUrl: './edit-donor.component.html',
  styleUrls: ['./edit-donor.component.css']
})
export class EditDonorComponent implements OnInit {
title = 'Update Donor';
  editDonorForm: FormGroup;
  donor: any;
  response:any;
  error: boolean;
  constructor(private titleService: Title, private route: ActivatedRoute, private router: Router, private authService: AuthenticationService, private formBuilder: FormBuilder, private donorService: DonorsService) { }

  ngOnInit() {
  	$('#loader').show();
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
    this.validateDonorForm();
    let id = this.route.snapshot.params['id'];
    this.donorService.editDonor(id).subscribe(
      data => {
        this.donor = data;
		this.editDonorForm.patchValue({
			first_name: this.donor.person.first_name, 
			last_name: this.donor.person.last_name, 
			email: this.donor.person.email, 
			phone: this.donor.person.phone, 
			line1: this.donor.person.line1, 
			line2: this.donor.person.line2, 
			postcode: this.donor.person.postcode, 
			city: this.donor.person.city, 
			entity_type: this.donor.entity_type,
		});
		if( this.donor.entity_type == 'company' ){
			this.editDonorForm.patchValue({'organization': this.donor.organization});
			this.editDonorForm.get('organization').setValidators([Validators.required]);
			$('.organization-container').removeClass('d-none');
		}else{
			this.editDonorForm.patchValue({'organization': ''});
			$('.organization-container').addClass('d-none');
		}
		$('#loader').hide();
      }
    )
	
  }

  get fbc() { return this.editDonorForm.controls; }
  
  validateDonorForm():void{
	  this.editDonorForm = this.formBuilder.group({
		 first_name: ['', [Validators.required]], 
		 last_name: ['', [Validators.required]], 
		 //phone: ['', [Validators.required, ukTelephoneValidator]], 
		 phone: ['', [Validators.required]], 
		 email: ['', [Validators.required, Validators.email]], 
		 line1: ['', [Validators.required]], 
		 line2: [''], 
		 postcode: ['', [Validators.required, ukPostcodeValidator]], 
		 city: ['', [Validators.required]], 
		 entity_type: ['', [Validators.required]],
		 organization: [''],
		 submit_continue: [''],
	  });
  }

  onSubmit(editDonorForm:any, submit_continue:number){
	//console.log(editDonorForm);return;
	if (this.editDonorForm.invalid) { return; }
	$('#loader').show();
    let id = this.route.snapshot.params['id'];
    let donorData = this.editDonorForm.value;
    this.donorService.updateDonor(id, donorData).subscribe(
		response => {
			if( response.success ){
				this.error = false;
				if( submit_continue == 1 ){
					this.router.navigate(['/admin/donations/add/'+id]);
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
		  this.editDonorForm.get('organization').setValidators([Validators.required]);
	  }else{
		  this.editDonorForm.get('organization').setValidators(null);
		  $('.organization-container').addClass('d-none');
	  }
	  this.editDonorForm.get('organization').updateValueAndValidity();
  }	
  
  
  
  public selectedValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.value});
  }
   
  
  
  
  
  
  
  
  
}