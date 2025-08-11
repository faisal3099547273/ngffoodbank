import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ReferrersService } from '../referrers.service';
import { ukTelephoneValidator } from '../../../shared/custom-validators';
import { Select2OptionData } from 'ng2-select2';
import { Referrers } from '../referrers';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-add-referrer',
  templateUrl: './add-referrer.component.html',
  styleUrls: ['./add-referrer.component.css']
})
export class AddReferrerComponent implements OnInit {
 title = 'Add Referrer';
  addReferrerForm: FormGroup;
  error:boolean = false;
  error_message:string = "";
  response:any = [];
  imageURL: string = "/assets/images/user.png";
  fileToUpload: File = null;
  constructor(private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder:FormBuilder, private referrersService:ReferrersService) { }

  ngOnInit() {
	  $('#loader').show(); 
	  this.title = this.authService.generatePageTitle( this.title );
	  this.titleService.setTitle(this.title);
	  this.validateAddReferrerForm();
	  $('#loader').hide(); 
  }
  
  get fbc() { return this.addReferrerForm.controls; }
  
  validateAddReferrerForm():void{
	  this.addReferrerForm = this.formBuilder.group({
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
  
  onSubmit(addReferrerForm:Referrers){
	  if (this.addReferrerForm.invalid) { return; }
	  $('#loader').show(); 
	  const formData = new FormData();
      Object.entries(this.addReferrerForm.value).forEach(
        ([key, value]: any[]) => {
          formData.set(key, value);
        }
      );	
	this.referrersService.addReferrer(formData).subscribe(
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