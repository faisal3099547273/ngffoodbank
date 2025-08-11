import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { environment } from '../../../../environments/environment';
import { SettingsService } from '../settings.service';
import { Select2OptionData } from 'ng2-select2';
import { General } from './general-setting';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-general',
  templateUrl: './general-setting.component.html',
  styleUrls: ['./general-setting.component.css']
})
export class GeneralSettingsComponent implements OnInit {
  title = 'General Settings';
  settingForm: FormGroup;
  company: any;
  error: boolean;
  deliveryType: string = '';
  response:any;
  imageURL: string = "/assets/images/default.gif";
  fileToUpload: File = null;
  constructor(private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder:FormBuilder, private settingService:SettingsService) { }

  ngOnInit() {
	$('#loader').show();
    this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
    this.validateSettingForm();
    this.settingService.getSetting().subscribe(
      data => {
        this.company = data;
        if( this.company.logo != "" ){
          this.imageURL = environment.assets_base_url+''+this.company.logo;
        }
        this.settingForm.patchValue(this.company);
          $('#loader').hide();  
      }
    )
  }
  triggerRecords() {
    // This function will be called when the dropdown selection changes
    // You can access the selected value using this.deliveryType
    console.log('Selected delivery type:', this.deliveryType);
    // You can perform any additional logic here based on the selected value
  }
  
  get fbc() { return this.settingForm.controls; }
  validateSettingForm():void{
	  this.settingForm = this.formBuilder.group({
		 company_name: ['', [Validators.required]],
		 email: ['', [Validators.required, Validators.pattern("^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$")]], 
		 phone: [''], 
		 max_referral_service_limit: [''], 
     max_parcel_recevied: [''], 
     deliveryType: [''],
		 address: [''], 
		 logo: [null],
	  });
  }
  
  showPreview(file: FileList){
      this.fileToUpload = file.item(0);
      this.settingForm.patchValue({
        logo: this.fileToUpload
      });
      this.settingForm.get('logo').updateValueAndValidity();
      var reader = new FileReader();
      reader.onload = (event:any) => {
        this.imageURL = event.target.result;
      }
      reader.readAsDataURL( this.fileToUpload );
  }

  onSubmit(settingForm:General){
	  if (this.settingForm.invalid) { return; }
	  $('#loader').show();
	  const formData = new FormData();
	Object.entries(this.settingForm.value).forEach(
	  ([key, value]: any[]) => {
		formData.set(key, value);
	  }
	);
	 
	  this.settingService.updateSetting(formData).subscribe(
      response => {
        if( response.success ){
          _notificaiton("success", response.message);
        }else{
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
		 });
  }
   
  public selectedValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.value});
  }
  

}