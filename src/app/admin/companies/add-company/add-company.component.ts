import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { CompaniesService } from '../companies.service';
import { Select2OptionData } from 'ng2-select2';
import { Companies } from '../companies';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-add-company',
  templateUrl: './add-company.component.html',
  styleUrls: ['./add-company.component.css']
})
export class AddCompanyComponent implements OnInit {
  title = 'Add Company'
  addCompanyForm: FormGroup;
  error:boolean = false;
  error_message:string = "";
  response:any = [];
  imageURL: string = "../assets/images/default.gif";
  fileToUpload: File = null;
  constructor(private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder:FormBuilder, private companiesService:CompaniesService) { }

  ngOnInit() {
	  this.title = this.authService.generatePageTitle( this.title );
	  this.titleService.setTitle(this.title);
	  this.validateAddCompanyForm();
	  $('#loader').hide(); 
  }
  
  validateAddCompanyForm():void{
	  this.addCompanyForm = this.formBuilder.group({
		 company_name: ['', [Validators.required]],
		 package: ['', [Validators.required]],
		 email: ['', [Validators.required, Validators.pattern("^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$")]], 
		 phone: [''], 
		 address: [''], 
		 max_referral_service_limit: [''],
		 schedule_type: [0],
		 receiver_form: [''],
		 logo: [null],
		 shourt_field:[''],
		 anomize_month:[''],
	  });
  }
  
  showPreview(file: FileList){
	this.fileToUpload = file.item(0);

	this.addCompanyForm.patchValue({
		logo: this.fileToUpload
	});
	this.addCompanyForm.get('logo').updateValueAndValidity();
  
	var reader = new FileReader();
	reader.onload = (event:any) => {
		this.imageURL = event.target.result;
	}
	reader.readAsDataURL( this.fileToUpload );
  }

  onSubmit(addCompanyForm:Companies){
	  if (this.addCompanyForm.invalid) { return; }
	  $('#loader').show(); 
	  const formData = new FormData();
      Object.entries(this.addCompanyForm.value).forEach(
        ([key, value]: any[]) => {
          formData.set(key, value);
        }
      );	
	this.companiesService.addCompany(formData).subscribe(
		res => {
			if( res.success ){
				this.error = false;
				this.router.navigate(['/admin/companies']);
				_notificaiton("success", res.message)
			}else{
				this.error = true;
				_notificaiton("error", res.message)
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
