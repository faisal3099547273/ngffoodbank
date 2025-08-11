import { Component, Renderer2, ElementRef, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
// import { FormBuilder, Validators, FormGroup } from '@angular/forms';\
import { FormBuilder, Validators, FormGroup,FormArray,FormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { CompaniesService } from '../companies.service';
import { environment } from '../../../../environments/environment';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { Companies } from '../companies';
declare function formatDate(date, format): any;
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-edit-company',
  templateUrl: './edit-company.component.html',
  styleUrls: ['./edit-company.component.css']
})
export class EditCompanyComponent implements OnInit {
  title = 'Update Company';
  editCompanyForm: FormGroup;
  company: Companies;
  response:any;
  imageURL: string = "/assets/images/default.gif";
  fileToUpload: File = null;
  error: boolean;
  receiverFormData: string;
  reciver_form: Array<any> = [
    { name: "Title", value: "title", checked: false },
	{ name: "First Name", value: "first_name", checked: false },
	{ name: "Last Name", value: "last_name", checked: false },
	{ name: "Email", value: "email", checked: false },
	{ name: "Contact Number", value: "phone", checked: false },
	{ name: "Address", value: "line1", checked: false },
	{ name: "Ward", value: "line2", checked: false },
	{ name: "City/town", value: "city", checked: false },
	{ name: "PostCode", value: "postcode", checked: false },
	{ name: "Gender", value: "gender", checked: false },
	{ name: "Cooking Facilities", value: "cooking_facility", checked: false },
	{ name: "Toiletries, Cleaning Products", value: "toiletries", checked: false },
	{ name: "Dietry Item", value: "diet_items", checked: false },
	{ name: "household Employed", value: "is_employed", checked: false },
	{ name: "Delivery Required", value: "delivery_required", checked: false },
	{ name: "Delivery Friday", value: "deliver_friday", checked: false },
	{ name: "Parcel Leave", value: "parcel_devliver_Instructions", checked: false },
	{ name: "Collection Location", value: "location", checked: false },
	{ name: "Allergies", value: "allergies", checked: false },
	{ name: "Notes For FoodBank", value: "notesforcompany", checked: false },
	{ name: "Adults In Household Male Female", value: "adults_male_female", checked: false },
	{ name: "Children In Household Male Female", value: "children_male_female", checked: false },
	{ name: "Adults In Household", value: "adults", checked: false },
	{ name: "Children In Household", value: "children", checked: false },
	{ name: "Baby Item", value: "baby_item", checked: false },
	{ name: "Pets", value: "pet", checked: false },
	{ name: "Ethnicity", value: "ethnicity", checked: false },
	{ name: "Spoken Languages", value: "spoken_languages", checked: false },
	{ name: "Service Start Date", value: "service_start_time", checked: false },
	{ name: "No. Of Weeks Service", value: "service_time", checked: false },
	{ name: "Main reason for support", value: "referral_reason", checked: false },
	{ name: "Referral Information Will Be Used By Foodbank", value: "confirm_referral_information", checked: false },
	{ name: "ID Seen", value: "id_seen", checked: false },
	{ name: "Address Seen", value: "address_seen", checked: false },
	{ name: "Main Source Of Incom", value: "incomesource", checked: false },
	{ name: "Referral Services", value: "referralservice", checked: false },
	{ name: "Client Type", value: "type", checked: false },
	{ name: "Proceed To Check In Process", value: "check_in_proccess", checked: false },
	{ name: "Plan", value: "plan", checked: false },
	{ name: "DOB", value: "dob", checked: false },

  ];
  showsubpackage:any = 'none';
  storeSubPackageData: any = 'time';
  packagedata:Array<any> = [
	{name: "First Serve",value: "time", checked:true},
	{name: "Date",value: "order"}
  ];
  constructor(private route: ActivatedRoute, private router: Router, private authService: AuthenticationService, private formBuilder: FormBuilder, private companyService: CompaniesService, private titleService: Title,private renderer: Renderer2, private el: ElementRef) { }

  ngOnInit() {
	this.title = this.authService.generatePageTitle( this.title );  
	this.titleService.setTitle(this.title);
    let id = this.route.snapshot.params['id'];
    this.companyService.editCompany(id).subscribe(
      data => {
        this.company = data;
		if( data.logo != "" ){
			this.imageURL = environment.assets_base_url+''+data.logo;
		}
		if(data.schedule_package_type != 'none'){
			console.log("Company:"+  data.schedule_package_type);
			this.showsubpackage = 'Schedule';
		}

		if(data.package == 'Full'){
			console.log("Company:"+  data.package);
			this.showsubpackage = 'Full';
		}
		if(data.schedule_package_type == 'time'){

			this.packagedata[0].checked = true;
			this.packagedata[1].checked = false;

		}else{
			this.packagedata[1].checked = true;
			this.packagedata[0].checked = false;

		}
        this.editCompanyForm.patchValue(this.company);
		console.log("Company:"+  data.receiver_form);
        this.editCompanyForm.patchValue(this.company);
		this.editCompanyForm.setControl('receiver_form_field', this.setExistingCheckbox(data.receiver_form, this.reciver_form, 'receiver_form_field' ));
		// this.editCompanyForm.get("receiver_form_field").setValidators([Validators.required]);
		
		$('#loader').hide();  
	}
    )
	this.validateCompanyForm();
  }
  validateCompanyForm():void{
	  this.editCompanyForm = this.formBuilder.group({
		 company_name: ['', [Validators.required]],
		 package: ['', [Validators.required]],
		 email: ['', [Validators.required, Validators.pattern("^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,4}$")]], 
		 phone: [''], 
		 address: [''], 
		 max_referral_service_limit: [''],
		 schedule_type: [0],
		 receiver_form: [''],
		receiver_form_field: this.formBuilder.array([]),
		 logo: [null],
		 default_referral_service_limit:['',[Validators.required]],
		 subpackge:[''],
		 subPackageStore:[''],
		 shourt_field:[''],
		 anomize_month:[''],
	  });
  }	

  
  setExistingCheckbox( Arr: string, dataArray, name): FormArray {
	const checkArray: FormArray = <FormArray>this.editCompanyForm.get(name);
	let selectedArr = [];
	if(Arr != null){
		selectedArr = Arr.split(',');
	}	 
	console.log("ReciverForm:"+selectedArr);
	dataArray.map(function (data, index) {
		if( selectedArr.indexOf(data.value) >= 0 ){
			data.checked = true;
			checkArray.push(new FormControl(data.value));
		}
			
	 });
	return checkArray;
}
  showPreview(file: FileList){
	this.fileToUpload = file.item(0);
	this.editCompanyForm.patchValue({
		logo: this.fileToUpload
	});
	this.editCompanyForm.get('logo').updateValueAndValidity();
	var reader = new FileReader();
	reader.onload = (event:any) => {
		this.imageURL = event.target.result;
	}
	reader.readAsDataURL( this.fileToUpload );
  }
  onCheckboxChecked(e, name, checkData) {
	console.log("Name:"+name);
    const checkArray: FormArray = <FormArray>this.editCompanyForm.get(name);
	var checkValue = e.target.value;
    if (e.target.checked) {
		checkArray.clear();
		// console.log("NameValue:"+e.target.value)

		
		for( var j = 0; j < checkData.length; j++ ){
			if(checkValue == 'adults' && checkData[j].value == 'adults_male_female'){
				checkData[j].checked = false;
			}

			if(checkValue == 'adults_male_female' && checkData[j].value == 'adults'){
				checkData[j].checked = false;
			}

			if(checkValue == 'children' && checkData[j].value == 'children_male_female'){
				checkData[j].checked = false;
			}

			if(checkValue == 'children_male_female' && checkData[j].value == 'children'){
				checkData[j].checked = false;
			}

			console.log("SSSNameValue:"+checkData[j].value);
			if(e.target.value == 'adults'){
			}
			if( e.target.value == 'none' ){
				checkData[j].checked = false;
				if( checkData[j].value == 'none' ){
					checkData[j].checked = true;
					checkArray.push(new FormControl(checkData[j].value));
				}

				
			}else{
				for( var c = 0; c < checkData.length; c++ ){
					if( checkData[c].value == 'none') {
						checkData[c].checked = false;
					}
				}
				if( checkData[j].checked == true ){
					checkArray.push(new FormControl(checkData[j].value));
				}else if( checkData[j].value == e.target.value ) {
					checkData[j].checked = true;
					checkArray.push(new FormControl(checkData[j].value));
				}else{
					checkData[j].checked = false;
				}
			}
		}
    } else {
      let i: number = 0;
      checkArray.controls.forEach((item: FormControl) => {
        if (item.value == e.target.value) {
          checkArray.removeAt(i);
          return;
        }
        i++;
      });
	  
	  for( var j = 0; j < checkData.length; j++ ){
		if( checkData[j].value == e.target.value ) {
			checkData[j].checked = false;
		}
	  }
	  
    }
  }
  packages(e){

	let value = (<HTMLSelectElement>document.getElementById('package')).value;
	console.log('Packed:'+value);
	this.showsubpackage = value;

}

selectsubpakage(e){

	console.log('temptValue:'+e.target.value);
	console.log('temptValueChecked:'+e.target.checked);
	let tempnewValue = e.target.value;

	if(e.target.value == 'time' && e.target.checked){
		this.packagedata[1].checked = false;
		this.packagedata[0].checked = true;
	}
	if(e.target.value == 'order' && e.target.checked){
		this.packagedata[0].checked = false;
		this.packagedata[1].checked = true;
	}

	if(e.target.value == 'time' && !e.target.checked){
		
		this.packagedata[0].checked = false;
		this.packagedata[1].checked = true;
		tempnewValue = 'order';
	}
	if(e.target.value == 'order' && !e.target.checked){
		this.packagedata[1].checked = false;
		this.packagedata[0].checked = true;
		tempnewValue = 'time';

	}

	
	const tempvalue = this.el.nativeElement.querySelector('#subpackageValue');
	this.renderer.setProperty(tempvalue, 'value', e.target.value);
	this.storeSubPackageData = tempnewValue;
	const temptype = this.editCompanyForm.get('subpackagestore');

}
  onSubmit(editCompanyForm:Companies){
	if (this.editCompanyForm.invalid) { return; }
	$('#loader').show(); 
    let id = this.route.snapshot.params['id'];
	const formData = new FormData();
	Object.entries(this.editCompanyForm.value).forEach(
		([key, value]: any[]) => {
			
			if(key == 'subPackageStore'){
				formData.set(key, this.storeSubPackageData);
			}else{
				formData.set(key, value);  
			  }
		//   formData.set(key, value);
		}
	);
	
	this.companyService.updateCompany(id, formData).subscribe(
		res => {
			if( res.success ){
				this.error = false;
				this.router.navigate(['/admin/companies']);
				_notificaiton("success", res.message);
			}else{
				this.error = true;
				_notificaiton("error", res.message);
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