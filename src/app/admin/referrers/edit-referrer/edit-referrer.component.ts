import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ReferrersService } from '../referrers.service';
import { ukTelephoneValidator } from '../../../shared/custom-validators';
import { Select2OptionData } from 'ng2-select2';
import { Referrers } from '../referrers';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-edit-referrer',
  templateUrl: './edit-referrer.component.html',
  styleUrls: ['./edit-referrer.component.css']
})
export class EditReferrerComponent implements OnInit {
title = 'Update Referrer';
  editReferrerForm: FormGroup;
  referrer: any;
  response:any;
  error: boolean;
  constructor(private titleService: Title, private route: ActivatedRoute, private router: Router, private authService: AuthenticationService, private formBuilder: FormBuilder, private referrerService: ReferrersService) { }

  ngOnInit() {
	$('#loader').show();  
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
    let id = this.route.snapshot.params['id'];
	this.validateReferrerForm();
	this.referrerService.editReferrer(id).subscribe(
      data => {
        this.referrer = data;
		this.editReferrerForm.patchValue({
			first_name: this.referrer.person.first_name, 
			last_name: this.referrer.person.last_name, 
			email: this.referrer.person.email, 
			phone: this.referrer.person.phone, 
			organization: this.referrer.organization,
			company_referrer: this.referrer.company_referrer,
			organization_type: this.referrer.organization_type,
		});
		$('#loader').hide();
      }
    );
  }
  
  get fbc() { return this.editReferrerForm.controls; }
  
  validateReferrerForm():void{
	  this.editReferrerForm = this.formBuilder.group({
		 first_name: ['', [Validators.required]], 
		 last_name: ['', [Validators.required]], 
		 organization: ['', [Validators.required]],
		 company_referrer: ['0', [Validators.required]],
		 organization_type: ['', [Validators.required]],
		 //phone: ['', [Validators.required, ukTelephoneValidator]], 
		 phone: ['', [Validators.required]], 
		 email: ['', [Validators.required, Validators.email]], 
	   });
  }

  onSubmit(editReferrerForm:Referrers){
    if (this.editReferrerForm.invalid) { return; }
	$('#loader').show();
    let id = this.route.snapshot.params['id'];
    let referrerData = this.editReferrerForm.value;
    this.referrerService.updateReferrer(id, referrerData).subscribe(
		response => {
			if( response.success ){
				this.error = false;
				_notificaiton("success", response.message);
				this.router.navigate(['/admin/referrers']);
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