import { Component, OnInit, Renderer2, ElementRef} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { ReceiversService } from '../receivers.service';
import { ukTelephoneValidator, ukPostcodeValidator } from '../../../shared/custom-validators';
import { Select2OptionData } from 'ng2-select2';
import { ReferrersService } from '../../referrers/referrers.service';
import { Receivers } from '../receivers';
declare function formatDate(date, format): any;
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-add-receiver',
  templateUrl: './add-receiver.component.html',
  styleUrls: ['./add-receiver.component.css']
})
export class AddReceiverComponent implements OnInit {
  package_type:any =  '';
  hideWard: boolean = false;
  hideCollactionLocation: boolean = false;

  title = 'Add Receiver';
  receiver_id:any='';
  receiver_error_check:any='';
  addReceiverForm: FormGroup;
  error:boolean = false;
  error_message:string = "";
  max_referral_service_limit:any = "";
  max_parcel_recevied_m:any = "";
  deliveryRequired: number;
  locationsAvailable: boolean = false;
  deliveryType:any = "";
  is_receiver_company:boolean = false;
  response:any = [];
  referrer_detail:any = [];
  wardslist: Array<Select2OptionData>;
  startValueWard:any = '';
//   locationsList: Array<Select2OptionData>;
locationsList: Array<Select2OptionData> = [];
default_referral_service_limit:any;
donated_items: any[] = [];

cookingFaciltyOther:any="";
cookingFaciltyOtherName:any ="";
//   deliveryType:any = "";

  button_add_male_adult_17_24:boolean = true;
  button_add_female_adult_17_24:boolean = true;
  button_minus_male_adult_17_24:boolean = true;
  button_minus_female_adult_17_24:boolean = true;
  input_male_adult_17_24:boolean =true;
  val_adult_17_24:any = "";
  inputValue: string = '';
  male_val_adult_17_24:any = "";
  female_val_adult_17_24:any = "";


  button_add_male_adult_25_64:boolean = true;
  button_add_female_adult_25_64:boolean = true;
  button_minus_male_adult_25_64:boolean = true;
  button_minus_female_adult_25_64:boolean = true;
  input_male_adult_25_64:boolean =true;
  
  val_adult_25_64:any = "";
//   inputValue: string = '';
  male_val_adult_25_64:any = "";
  female_val_adult_25_64:any = "";


  button_add_male_adult_65:boolean = true;
  button_add_female_adult_65:boolean = true;
  button_minus_male_adult_65:boolean = true;
  button_minus_female_adult_65:boolean = true;
  input_male_adult_65:boolean =true;
  val_adult_65:any = "";
//   inputValue: string = '';
  male_val_adult_65:any = "";
  female_val_adult_65:any = "";


  button_add_male_child_0_4:boolean = true;
  button_add_female_child_0_4:boolean = true;
  button_minus_male_child_0_4:boolean = true;
  button_minus_female_child_0_4:boolean = true;
  input_male_child_0_4:boolean =true;
  val_child_0_4:any = "";
//   inputValue: string = '';
  male_val_child_0_4:any = "";
  female_val_child_0_4:any = "";


  button_add_male_child_5_11:boolean = true;
  button_add_female_child_5_11:boolean = true;
  button_minus_male_child_5_11:boolean = true;
  button_minus_female_child_5_11:boolean = true;
  input_male_child_5_11:boolean =true;
  val_child_5_11:any = "";
//   inputValue: string = '';
  male_val_child_5_11:any = "";
  female_val_child_5_11:any = "";

  button_add_male_child_12_16:boolean = true;
  button_add_female_child_12_16:boolean = true;
  button_minus_male_child_12_16:boolean = true;
  button_minus_female_child_12_16:boolean = true;
  input_male_child_12_16:boolean =true;
  val_child_12_16:any = "";
//   inputValue: string = '';
  male_val_child_12_16:any = "";
  female_val_child_12_16:any = "";
  baby_item_value:any = "formula";

  referral_main_reason:any = 0;


  petInformation:any="";
  paymentNofiyMessage:any="";


  startValueLocation:any = '';
  selectedLocation: any = '';
  today:any = new Date();
  public startValueIndividualReceiver:any = [];
  individual_receivers: Array<Select2OptionData>;

  baby_item_value_formula:any = "none";
  baby_item_value_nappies:any = "none";

  checked_dogs:any = "none";
  checked_cats:any = "none";
  checked_pet_other:any = "none";
  isHidden: boolean = false;
//   cookingFacilitiesData: Array<any> = [
//     { name: "Microwave", value: "microwave", checked: false },
// 	{ name: "Oven", value: "oven", checked: false },
// 	{ name: "Hob", value: "hob", checked: false },
// 	{ name: "Kettle", value: "kettle" },
// 	{ name: "None", value: "none", checked: true }
//   ];

seenID:any = 0;
seenAddress:any = 0;
selectType:any = 'none';
typeOther:number = 0;
extraHelpValue:any = 0;
checkinProccessValue:any = 1;
showTempTYpe: any = 'standered';
storeTempTYpeData: any = '';
tempType: Array<any> = [
	{ name: "Student", value: "student", checked: false },
	{ name: "Out of area", value: "Out of area", checked: false },
	{ name: "Other", value: "other", checked: false },

];

cookingFacilitiesData: Array<any> = [
    { name: "Microwave", value: "microwave" },
	{ name: "Oven", value: "oven" },
	{ name: "Hob", value: "hob" },
	{ name: "Kettle", value: "kettle" },
	// { name: "None", value: "none", checked: true }
	{ name: "All", value: "all"},
	{ name: "Other", value: "other"}
  ];

//   deliveryRequired: number = 0;

  dietItemsData: Array<any> = [
    { name: "Vegetarian", value: "vegetarian", checked: false },
	{ name: "Halal", value: "halal", checked: false },
	{ name: "Diabetic", value: "diabetic", checked: false },
	{ name: "Gluten Free", value: "gluten free", checked: false },
	{ name: "Other", value: "other", checked: false },
	{ name: "None", value: "none", checked: false },
  ];
  toiletriesData: Array<any> = [
    { name: "Shower Gel", value: "Shower Gel", checked: false },
	{ name: "Toothpaste", value: "Toothpaste", checked: false },
	{ name: "Bleach", value: "Bleach", checked: false },
	{ name: "Anti Bacterial", value: "Anti Bacterial", checked: false },
  ];


  petData: Array<any> = [
	{name: "Cats", value: "cats"},
	{name: "Dogs", value: "dogs"},
	{name: "Other", value: "other"},
  ];

  babyItem:Array<any> = [
	{name: "Formula",value: "formula"},
	{name: "Nappies",value: "napies"}
  ];



  EthnicityData : Array<any> = [
		'British','English' ,'Northern Irish','Scottish Welsh','Irish','Irish Traveller or Gypsy','European' ,'Another white background', 'Bangladesh','Chinese','Indian','Pakistani','Another Asian background','African','Caribbean','Another Black Background','Asian and White','Black African and white','Another mixed background','Another ethnic background','Prefer not to say'];
  referralReasonsData: Array<any> = [
    { name: "Benefit Changes", value: "Benefit Changes", checked: false },
	{ name: "Benefit Delays", value: "Benefit Delays", checked: false },
	{ name: "Low Income", value: "Low Income", checked: false },
	{ name: "Refused short term benefit advance", value: "Refused short term benefit advance", checked: false },
	{ name: "Delayed Wages", value: "Delayed Wages", checked: false },
	{ name: "Debt", value: "Debt", checked: false },
	{ name: "Domestic Abuse", value: "Domestic Abuse", checked: false },
	{ name: "Homeless", value: "Homeless", checked: false },
	{ name: "No recourse to public funds", value: "No recourse to public funds", checked: false },
	{ name: "Sickness / Ill Health", value: "Sickness / Ill Health", checked: false },
	{ name: "Child holiday meals", value: "Child holiday meals", checked: false },
	{ name: "Universal Credit", value: "Universal Credit", checked: false },
	{ name: "Tax Credit", value: "Tax Credit", checked: false },
	{ name: "Pension Credit", value: "Pension Credit", checked: false },
	{ name: "JSA", value: "JSA", checked: false },
	{ name: "Unemployed", value: "unemployed", checked: false },
	{ name: "Benefits Sanctioned", value: "benefits sanctioned", checked: false },
	{ name: "Sofa Surfing ", value: "sofa surfing ", checked: false },
	{ name: "Other", value: "other", checked: false },
  ];

  incomeSource:Array<any> = [
	{name: "Employment – full time",value: "Employment – full time", checked:false},
	{name: "Employment – part time",value: "Employment – part time",checked:false},
	{name: "Employment – 0 hours/agency",value: "Employment – 0 hours/agency",checked:false},
	{name: "Benefits",value: "Benefits",checked:false},
	{name: "Asylum Seaker - Income",value: "Asylum Seaker - Income",checked:false},
	{name: "Student",value: "Student",checked:false},
	{name: "No income",value: "No income",checked:false},
	{name: "Pension",value: "Pension",checked:false},
	{name: "Other",value: "Other",checked:false},
  ];


  referralService:Array<any> = [
	{name: "Baby clothes/Equipment",value: "Baby clothes/Equipment",checked:false},
	{name: "Energy Bills",value: "Energy Bills",checked:false},
	{name: "Debt",value: "Debt",checked:false},
	{name: "Benefits",value: "Benefits",checked:false},
	{name: "Homelessness",value: "Homelessness",checked:false},
	{name: "Asylum",value: "Asylum",checked:false},
	{name: "Housing Problems",value: "Housing Problems",checked:false},
	{name: "Pregnancy/pregnancy loss",value: "Pregnancy/pregnancy loss",checked:false},
	{name: "Clothing",value: "Clothing",checked:false},
	{name: "Housing items/fixtures",value: "Housing items/fixtures",checked:false},
	{name: "Budgeting",value: "Budgeting",checked:false},
  ];

  
  constructor(private route: ActivatedRoute, private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder:FormBuilder, private receiversService:ReceiversService, private referrersService:ReferrersService,private renderer: Renderer2, private el: ElementRef) { }

  ngOnInit() {
	$('#loader').show();
	this.default_referral_service_limit = this.authService.getWebSetting('default_referral_service_limit')?this.authService.getWebSetting('default_referral_service_limit'):4;
  	this.max_referral_service_limit = this.authService.getWebSetting('max_referral_service_limit')?this.authService.getWebSetting('max_referral_service_limit'):4;	  
  	this.max_parcel_recevied_m = this.authService.getWebSetting('max_parcel_recevied')?this.authService.getWebSetting('max_parcel_recevied'):4;	  
  	this.deliveryType = this.authService.getWebSetting('deliveryType')?this.authService.getWebSetting('deliveryType'):"delivery&collection";	  
	this.deliveryRequired = this.deliveryType === "delivery" ? 1 : 0;

	this.package_type =  this.authService.getWebSetting('schedule_package_type');
	// debugger;
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
	this.validateAddReceiverForm();
	let id = this.route.snapshot.params['id'];
	this.is_receiver_company = this.route.snapshot.queryParams['company'];
	if( this.is_receiver_company ) {
		$('.individual-block').hide();
		$('.company-block').show();
		this.addReceiverForm.get("is_employed").clearValidators();
		this.addReceiverForm.get("is_employed").updateValueAndValidity();
		this.addReceiverForm.get("confirm_referral_information").clearValidators();
		this.addReceiverForm.get("confirm_referral_information").updateValueAndValidity();
	}else{
		
		this.addReceiverForm.get("organisation").clearValidators();
		this.addReceiverForm.get("organisation").updateValueAndValidity();
		$('.company-block').hide();
	}
	this.receiversService.listReceivers().subscribe(
	  data => {
		this.individual_receivers = data.receiver;
	  }
	);
	this.receiversService.listWards().subscribe(
		data => {
		  this.wardslist = data;
		}
  	);
	  this.receiversService.listLocations().subscribe(
		data => {
			// debugger;
		  this.locationsList = data;
		}
	  );
	  
	if( id !="") {
		this.referrersService.editReferrer(id).subscribe(
		  data => {
			 this.referrer_detail = data;
			 this.addReceiverForm.get("confirm_referral_information").setValidators([Validators.requiredTrue]);
			 this.addReceiverForm.get("service_time").setValidators([Validators.required, Validators.pattern("^[0-9]*$")]);
			 this.addReceiverForm.get("max_parcel_recevied").setValidators([Validators.required, Validators.pattern("^[0-9]*$")]);
			 this.addReceiverForm.get("service_start_time").setValidators([Validators.required]);
			 this.addReceiverForm.get("referral_reason").setValidators([Validators.required]);
			 if( this.is_receiver_company ) {
				this.addReceiverForm.get("referral_reason").clearValidators();
				this.addReceiverForm.get("referral_reason").updateValueAndValidity();
			}else{
				this.addReceiverForm.get("referral_reason").setValidators([Validators.required]);
			}
			$('#loader').hide();
		  }
		);
	}else{
		$('#loader').hide();
	}
	$('[data-toggle="tooltip"]').tooltip();

	if(!this.hideCollactionLocation){
	
	
	}
// this.addReceiverForm.get('location').setValidators(this.getLocationValidator());
//     this.addReceiverForm.get('location').updateValueAndValidity();

	// this.receiversService.receiverID().subscribe(this.hideCollactionLocation = true;
				// const locationControl2 = this.addReceiverForm.get('location');
				//  locationControl2.clearValidators();
	// 	data => {
	// 		console.log('ReciverID: '+ data);
	// 		(<HTMLInputElement>document.getElementById("receiver_id")).value = data;
	// 		(<HTMLInputElement>document.getElementById("receiver_id")).setAttribute("max",data);
	// 		this.receiver_id = data;
	// 		// this.receiver_id = [Validators.max(data)];
	// 		$("#AddReceiverModal").modal('show');
	// 		$('#loader').hide();
	// 	}
	// );

  }
  getLocationValidator() {
    return this.deliveryRequired === 0 ? [Validators.required] : null;
  }
  updateDeliveryRequired(value: number) {
    this.deliveryRequired = value;
	console.log("SET:"+value);
    const locationControl = this.addReceiverForm.get('location');
    locationControl.clearValidators();
    locationControl.setValidators(this.getLocationValidator());
    locationControl.updateValueAndValidity();
  }
  recerviverIdCheck(event){

	console.log('ReciverID: '+ event.target.value);
	var id = event.target.value;

	if(this.receiver_id < id){
		_notificaiton("error", "ID cannot be greater then "+this.receiver_id);
		const ReciverID = this.addReceiverForm.get('receiver_id');
		ReciverID.clearValidators();
		ReciverID.setValidators([Validators.max(this.receiver_id)]);
		ReciverID.updateValueAndValidity();
		this.receiver_error_check = 1;
	}else{
		this.receiver_error_check = 0;
		const ReciverID = this.addReceiverForm.get('receiver_id');
		ReciverID.clearValidators();
		ReciverID.setValidators(null);
		ReciverID.updateValueAndValidity();
	}

  }
  checkID(e){
	this.seenID = 0;

	if(e.target.checked){

		this.seenID = 1;

	}

}

addressSeen(e){
	this.seenAddress = 0;

	if(e.target.checked){

		this.seenAddress = 1;

	}

}

  get fbc() { return this.addReceiverForm.controls; }
  
  validateAddReceiverForm():void{
	  this.addReceiverForm = this.formBuilder.group({
		registration_date: [new Date()],
		title: ['', [Validators.required]],
		gender: ['', [Validators.required]],
		first_name: ['', [Validators.required]],
		last_name: ['', [Validators.required]],
		email: ['', [Validators.email]], 
		is_employed: ['0', [Validators.required]], 
		organisation: ['', [Validators.required]],
		phone: ['', [Validators.required, ukTelephoneValidator]],
		line1: ['', [Validators.required]],
		line2: ['', [Validators.required]], 
		postcode: ['', [Validators.required, ukPostcodeValidator]], 
		city: ['', [Validators.required]],
		location: [''],
		plan: ['', [Validators.required]],
		dob:['',[Validators.required]],
		// adult_17_24: [''], 
		// adult_25_64: [''], 
		// adult_65: [''], 
		// child_0_4: [''], 
		// child_5_11: [''], 
		// child_12_16: [''],
		adult_17_24: [''], 
		male_adult_17_24: [''], 
		female_adult_17_24: [''], 
		adult_25_64: [''], 
		male_adult_25_64: [''], 
		female_adult_25_64: [''], 
		adult_65: [''], 
		male_adult_65: [''], 
		female_adult_65: [''],
		child_0_4: [''],
		male_child_0_4: [''],
	    female_child_0_4: [''],
		child_5_11: [''], 
		male_child_5_11: [''], 
		female_child_5_11: [''], 
		child_12_16: [''],
		male_child_12_16: [''],
		female_child_12_16: [''],
		ethnicity: ['', [Validators.required]],
		pet: [''],
		cat:[''],
		dog:[''],
		other_pet:[''],
		other_pet_name:[''],
		individual_receivers : [''],
		is_referrer_number : [''],
		cooking_facility: this.formBuilder.array(['none'], [Validators.required]),
		other_cooking_name:[''],
		diet_items: this.formBuilder.array(['none']),
		toiletries: this.formBuilder.array([]),
		allergies : [''],
		notes : [''],
		spoken_languages : [''],
		delivery_required: ['0', [Validators.required]], 
		service_time: [this.default_referral_service_limit],
		max_parcel_recevied: [this.max_parcel_recevied_m],
		service_start_time: [new Date()],
		referral_reason: this.formBuilder.array([Validators.required]),
		confirm_referral_information:[true, Validators.requiredTrue],
		deliver_friday:[false, Validators.requiredTrue],
		parcel_devliver_Instructions:[''],
		baby_item:[''],
		baby_formula_name:[''],
		baby_napies_size:[''],

		typeOther:[],
		type:['1', [Validators.required]],
		tempTypeStore:[''],
		extraHelp:['0', [Validators.required]],
		check_in_proccess:['0', [Validators.required]],
		id_seen:['0'],
		address_seen:['0'],
		incomesource: this.formBuilder.array([],[Validators.required]),
		referralservice: this.formBuilder.array([]),
	  });
	
	  this.addReceiverForm.get('male_adult_17_24').disable();
	  this.addReceiverForm.get('female_adult_17_24').disable();
	  this.addReceiverForm.get('male_adult_25_64').disable();
	  this.addReceiverForm.get('female_adult_25_64').disable();
	  this.addReceiverForm.get('male_adult_65').disable();
	  this.addReceiverForm.get('female_adult_65').disable();


	  this.addReceiverForm.get('male_child_0_4').disable();
	  this.addReceiverForm.get('female_child_0_4').disable();
	  this.addReceiverForm.get('male_child_5_11').disable();
	  this.addReceiverForm.get('female_child_5_11').disable();
	  this.addReceiverForm.get('male_child_12_16').disable();
	  this.addReceiverForm.get('female_child_12_16').disable();
	  this.removeFields(this.addReceiverForm);
  }
  changeIndividualReceiver(event){
	  this.addReceiverForm.value.individual_receivers = event.value;
  }

  buttonAdult_17_24(event){

	this.val_adult_17_24 = event.target.value;
  // const val = event.target.value;
  if(this.val_adult_17_24 > 0){
	 this.button_add_male_adult_17_24 = false;
	 this.button_add_female_adult_17_24 = false
	 this.button_minus_male_adult_17_24 = false;
	 this.button_minus_female_adult_17_24 = false;
  //    this.input_male_adult_17_24 = false;
	this.addReceiverForm.get('male_adult_17_24').enable();
	this.addReceiverForm.get('female_adult_17_24').enable();


 }else{
	 this.button_add_male_adult_17_24 = true;
	 this.button_add_female_adult_17_24 = true;
	 this.button_minus_male_adult_17_24 = true;
	 this.button_minus_female_adult_17_24 = true;
  //    this.input_male_adult_17_24 = true;
	 this.addReceiverForm.get('male_adult_17_24').disable();
	 this.addReceiverForm.get('female_adult_17_24').disable();

 }

  // console.log('Input Value:', this.inputValue);
  const male_adult_17_24 = this.el.nativeElement.querySelector('#male_adult_17_24');
  this.renderer.setProperty(male_adult_17_24, 'value', '');
  const female_adult_17_24 = this.el.nativeElement.querySelector('#female_adult_17_24');
  this.renderer.setProperty(female_adult_17_24, 'value', '');

}

maleAdultValue_17_24(event){

  this.male_val_adult_17_24 = event.target.value;
  const female_adult_17_24 = this.el.nativeElement.querySelector('#female_adult_17_24');

  console.log("PR"+female_adult_17_24.value);
  console.log("This ad_val: "+this.val_adult_17_24);
  const sumValue = Number(female_adult_17_24.value || 0) + Number(this.male_val_adult_17_24 || 0);
  // console.log("sumValue: "+sumValue);

  if(sumValue > this.val_adult_17_24){
	//   alert('Sum of male and femal value must be less then adult 17 to 24');
	  _notificaiton('error','Sum of male and femal value must be less then adult 17 to 24');
	  
	  const reming_value =  Number(this.val_adult_17_24 || 0) - Number(female_adult_17_24.value || 0);
	  const male_adult_17_24 = this.el.nativeElement.querySelector('#male_adult_17_24');
	  console.log("Reming Value: "+ reming_value);
	  console.log("Female Value: "+ female_adult_17_24);
	  
	  if( reming_value >= 0){

		  this.renderer.setProperty(male_adult_17_24, 'value', reming_value);
	  }else{
		  this.renderer.setProperty(male_adult_17_24, 'value', '');

	  }

	  this.male_val_adult_17_24 = reming_value;

  }


}


femaleAdultValue_17_24(event){

  this.female_val_adult_17_24 = event.target.value;
  const male_adult_17_24 = this.el.nativeElement.querySelector('#male_adult_17_24');

  console.log("PR"+male_adult_17_24.value);
  console.log("This ad_val: "+this.val_adult_17_24);
  const sumValue = Number(male_adult_17_24.value || 0) + Number(this.female_val_adult_17_24 || 0);
  console.log("sumValue: "+sumValue);

  if(sumValue > this.val_adult_17_24){
	//   alert('Sum of male and femal value must be less then adult 17 to 24');
	  _notificaiton('error','Sum of male and femal value must be less then adult 17 to 24');

	  const reming_value =  Number(this.val_adult_17_24 || 0)-Number(male_adult_17_24.value || 0);
	  const female_adult_17_24 = this.el.nativeElement.querySelector('#female_adult_17_24');
	  console.log("Reming Value: "+ reming_value);
	  if( reming_value >= 0){

		  this.renderer.setProperty(female_adult_17_24, 'value', reming_value);
	  }else{
		  this.renderer.setProperty(female_adult_17_24, 'value', '');

	  }
	  this.female_val_adult_17_24 = reming_value;

  }


}


buttonAdult_25_64(event){

  this.val_adult_25_64 = event.target.value;
  // const val = event.target.value;
  if(this.val_adult_25_64 > 0){
	 this.button_add_male_adult_25_64 = false;
	 this.button_add_female_adult_25_64 = false
	 this.button_minus_male_adult_25_64 = false;
	 this.button_minus_female_adult_25_64 = false;
  //    this.input_male_adult_17_24 = false;
	this.addReceiverForm.get('male_adult_25_64').enable();
	this.addReceiverForm.get('female_adult_25_64').enable();


 }else{
	 this.button_add_male_adult_25_64 = true;
	 this.button_add_female_adult_25_64 = true;
	 this.button_minus_male_adult_25_64 = true;
	 this.button_minus_female_adult_25_64 = true;
  //    this.input_male_adult_17_24 = true;
	 this.addReceiverForm.get('male_adult_25_64').disable();
	 this.addReceiverForm.get('female_adult_25_64').disable();

 }

  // console.log('Input Value:', this.inputValue);
  const male_adult_17_24 = this.el.nativeElement.querySelector('#male_adult_25_64');
  this.renderer.setProperty(male_adult_17_24, 'value', '');
  const female_adult_17_24 = this.el.nativeElement.querySelector('#female_adult_25_64');
  this.renderer.setProperty(female_adult_17_24, 'value', '');

}



maleAdultValue_25_64(event){

  this.male_val_adult_25_64 = event.target.value;
  const female_adult_25_64 = this.el.nativeElement.querySelector('#female_adult_25_64');

  console.log("PR"+female_adult_25_64.value);
  console.log("This ad_val: "+this.val_adult_25_64);
  const sumValue = Number(female_adult_25_64.value || 0) + Number(this.male_val_adult_25_64 || 0);
  // console.log("sumValue: "+sumValue);

  if(sumValue > this.val_adult_25_64){
	//   alert('Sum of male and femal value must be less then adult 25 to 64');
	  _notificaiton('error','Sum of male and femal value must be less then adult 25 to 64');

	  const reming_value =  Number(this.val_adult_25_64 || 0) - Number(female_adult_25_64.value || 0);
	  const male_adult_25_64 = this.el.nativeElement.querySelector('#male_adult_25_64');
	  console.log("Reming Value: "+ reming_value);
	  console.log("Female Value: "+ female_adult_25_64);
	  
	  if( reming_value >= 0){

		  this.renderer.setProperty(male_adult_25_64, 'value', reming_value);
	  }else{
		  this.renderer.setProperty(male_adult_25_64, 'value', '');

	  }
	  this.male_val_adult_25_64 = reming_value;

  }


}

femaleAdultValue_25_64(event){

  this.female_val_adult_25_64 = event.target.value;
  const male_adult_25_64 = this.el.nativeElement.querySelector('#male_adult_25_64');

  console.log("PR"+male_adult_25_64.value);
  console.log("This ad_val: "+this.val_adult_25_64);
  const sumValue = Number(male_adult_25_64.value || 0) + Number(this.female_val_adult_25_64 || 0);
  console.log("sumValue: "+sumValue);

  if(sumValue > this.val_adult_25_64){
	//   alert('Sum of male and femal value must be less then adult 25 to 64');
	  _notificaiton('error','Sum of male and femal value must be less then adult 25 to 64');

	  const reming_value =  Number(this.val_adult_25_64 || 0)-Number(male_adult_25_64.value || 0);
	  const female_adult_25_64 = this.el.nativeElement.querySelector('#female_adult_25_64');
	  console.log("Reming Value: "+ reming_value);
	  if( reming_value >= 0){

		  this.renderer.setProperty(female_adult_25_64, 'value', reming_value);
	  }else{
		  this.renderer.setProperty(female_adult_25_64, 'value', '');

	  }
	  this.female_val_adult_25_64 = reming_value;

  }


}




buttonAdult_65(event){

  this.val_adult_65 = event.target.value;
  // const val = event.target.value;
  if(this.val_adult_65 > 0){
	 this.button_add_male_adult_65 = false;
	 this.button_add_female_adult_65 = false
	 this.button_minus_male_adult_65 = false;
	 this.button_minus_female_adult_65 = false;
  //    this.input_male_adult_17_24 = false;
	this.addReceiverForm.get('male_adult_65').enable();
	this.addReceiverForm.get('female_adult_65').enable();


 }else{
	 this.button_add_male_adult_65 = true;
	 this.button_add_female_adult_65 = true;
	 this.button_minus_male_adult_65 = true;
	 this.button_minus_female_adult_65 = true;
  //    this.input_male_adult_17_24 = true;
	 this.addReceiverForm.get('male_adult_65').disable();
	 this.addReceiverForm.get('female_adult_65').disable();

 }

  // console.log('Input Value:', this.inputValue);
  const male_adult_65 = this.el.nativeElement.querySelector('#male_adult_65');
  this.renderer.setProperty(male_adult_65, 'value', '');
  const female_adult_65 = this.el.nativeElement.querySelector('#female_adult_65');
  this.renderer.setProperty(female_adult_65, 'value', '');

}



maleAdultValue_65(event){

  this.male_val_adult_65 = event.target.value;
  const female_adult_65 = this.el.nativeElement.querySelector('#female_adult_65');

  console.log("PR"+female_adult_65.value);
  console.log("This ad_val: "+this.val_adult_65);
  const sumValue = Number(female_adult_65.value || 0) + Number(this.male_val_adult_65 || 0);
  // console.log("sumValue: "+sumValue);

  if(sumValue > this.val_adult_65){
	//   alert('Sum of male and femal value must be less then adult 65');
	_notificaiton('error','Sum of male and femal value must be less then adult 65');
	
	  const reming_value =  Number(this.val_adult_65 || 0) - Number(female_adult_65.value || 0);
	  const male_adult_65 = this.el.nativeElement.querySelector('#male_adult_65');
	  console.log("Reming Value: "+ reming_value);
	  console.log("Female Value: "+ female_adult_65);
	  
	  if( reming_value >= 0){

		  this.renderer.setProperty(male_adult_65, 'value', reming_value);
	  }else{
		  this.renderer.setProperty(male_adult_65, 'value', '');

	  }
  this.male_val_adult_65 = reming_value;

  }


}

femaleAdultValue_65(event){

  this.female_val_adult_65 = event.target.value;
  const male_adult_65 = this.el.nativeElement.querySelector('#male_adult_65');

  console.log("PR"+male_adult_65.value);
  console.log("This ad_val: "+this.val_adult_65);
  const sumValue = Number(male_adult_65.value || 0) + Number(this.female_val_adult_65 || 0);
  console.log("sumValue: "+sumValue);

  if(sumValue > this.val_adult_65){
	//   alert('Sum of male and femal value must be less then adult 65');
	  _notificaiton('error','Sum of male and femal value must be less then adult 65');

	  const reming_value =  Number(this.val_adult_65 || 0)-Number(male_adult_65.value || 0);
	  const female_adult_65 = this.el.nativeElement.querySelector('#female_adult_65');
	  console.log("Reming Value: "+ reming_value);
	  if( reming_value >= 0){

		  this.renderer.setProperty(female_adult_65, 'value', reming_value);
	  }else{
		  this.renderer.setProperty(female_adult_65, 'value', '');

	  }
  this.female_val_adult_65 = reming_value;

  }


}



buttonChild_0_4(event){

  this.val_child_0_4 = event.target.value;
  // const val = event.target.value;
  if(this.val_child_0_4 > 0){
	 this.button_add_male_child_0_4 = false;
	 this.button_add_female_child_0_4 = false
	 this.button_minus_male_child_0_4 = false;
	 this.button_minus_female_child_0_4 = false;
  //    this.input_male_adult_17_24 = false;
	this.addReceiverForm.get('male_child_0_4').enable();
	this.addReceiverForm.get('female_child_0_4').enable();


 }else{
	 this.button_add_male_child_0_4 = true;
	 this.button_add_female_child_0_4 = true;
	 this.button_minus_male_child_0_4 = true;
	 this.button_minus_female_child_0_4 = true;
  //    this.input_male_adult_17_24 = true;
	 this.addReceiverForm.get('male_child_0_4').disable();
	 this.addReceiverForm.get('female_child_0_4').disable();

 }

  // console.log('Input Value:', this.inputValue);
  const male_child_0_4 = this.el.nativeElement.querySelector('#male_child_0_4');
  this.renderer.setProperty(male_child_0_4, 'value', '');
  const female_child_0_4 = this.el.nativeElement.querySelector('#female_child_0_4');
  this.renderer.setProperty(female_child_0_4, 'value', '');

}



maleChildValue_0_4(event){

  this.male_val_child_0_4 = event.target.value;
  const female_child_0_4 = this.el.nativeElement.querySelector('#female_child_0_4');

  console.log("PR"+female_child_0_4.value);
  console.log("This ad_val: "+this.val_child_0_4);
  const sumValue = Number(female_child_0_4.value || 0) + Number(this.male_val_child_0_4 || 0);
  // console.log("sumValue: "+sumValue);

  if(sumValue > this.val_child_0_4){
	//   alert('Sum of male and femal value must be less then child 0 to 4');
	_notificaiton('error','Sum of male and femal value must be less then child 0 to 4');
	  const reming_value =  Number(this.val_child_0_4 || 0) - Number(female_child_0_4.value || 0);
	  const male_child_0_4 = this.el.nativeElement.querySelector('#male_child_0_4');
	  console.log("Reming Value: "+ reming_value);
	  console.log("Female Value: "+ female_child_0_4);
	  
	  if( reming_value >= 0){

		  this.renderer.setProperty(male_child_0_4, 'value', reming_value);
	  }else{
		  this.renderer.setProperty(male_child_0_4, 'value', '');

	  }
  this.male_val_child_0_4 = reming_value;

  }


}

femaleChildValue_0_4(event){

  this.female_val_child_0_4 = event.target.value;
  const male_child_0_4 = this.el.nativeElement.querySelector('#male_child_0_4');

  console.log("PR"+male_child_0_4.value);
  console.log("This ad_val: "+this.val_child_0_4);
  const sumValue = Number(male_child_0_4.value || 0) + Number(this.female_val_child_0_4 || 0);
  console.log("sumValue: "+sumValue);

  if(sumValue > this.val_child_0_4){
	//   alert('Sum of male and femal value must be less then child 0 to 4');
	  _notificaiton('error','Sum of male and femal value must be less then child 0 to 4');
	  const reming_value =  Number(this.val_child_0_4 || 0)-Number(male_child_0_4.value || 0);
	  const female_child_0_4 = this.el.nativeElement.querySelector('#female_child_0_4');
	  console.log("Reming Value: "+ reming_value);
	  if( reming_value >= 0){

		  this.renderer.setProperty(female_child_0_4, 'value', reming_value);
	  }else{
		  this.renderer.setProperty(female_child_0_4, 'value', '');

	  }
  this.female_val_child_0_4 = reming_value;

  }


}



buttonChild_5_11(event){

  this.val_child_5_11 = event.target.value;
  // const val = event.target.value;
  if(this.val_child_5_11 > 0){
	 this.button_add_male_child_5_11 = false;
	 this.button_add_female_child_5_11 = false
	 this.button_minus_male_child_5_11 = false;
	 this.button_minus_female_child_5_11 = false;
  //    this.input_male_adult_17_24 = false;
	this.addReceiverForm.get('male_child_5_11').enable();
	this.addReceiverForm.get('female_child_5_11').enable();


 }else{
	 this.button_add_male_child_5_11 = true;
	 this.button_add_female_child_5_11 = true;
	 this.button_minus_male_child_5_11 = true;
	 this.button_minus_female_child_5_11 = true;
  //    this.input_male_adult_17_24 = true;
	 this.addReceiverForm.get('male_child_5_11').disable();
	 this.addReceiverForm.get('female_child_5_11').disable();

 }

  // console.log('Input Value:', this.inputValue);
  const male_child_5_11 = this.el.nativeElement.querySelector('#male_child_5_11');
  this.renderer.setProperty(male_child_5_11, 'value', '');
  const female_child_5_11 = this.el.nativeElement.querySelector('#female_child_5_11');
  this.renderer.setProperty(female_child_5_11, 'value', '');

}



maleChildValue_5_11(event){

  this.male_val_child_5_11 = event.target.value;
  const female_child_5_11 = this.el.nativeElement.querySelector('#female_child_5_11');

  console.log("PR"+female_child_5_11.value);
  console.log("This ad_val: "+this.val_child_5_11);
  const sumValue = Number(female_child_5_11.value || 0) + Number(this.male_val_child_5_11 || 0);
  // console.log("sumValue: "+sumValue);

  if(sumValue > this.val_child_5_11){
	//   alert('Sum of male and femal value must be less then child 5 to 11');
	_notificaiton('error','Sum of male and femal value must be less then child 5 to 11');
	  const reming_value =  Number(this.val_child_5_11 || 0) - Number(female_child_5_11.value || 0);
	  const male_child_5_11 = this.el.nativeElement.querySelector('#male_child_5_11');
	  console.log("Reming Value: "+ reming_value);
	  console.log("Female Value: "+ female_child_5_11);
	  
	  if( reming_value >= 0){

		  this.renderer.setProperty(male_child_5_11, 'value', reming_value);
	  }else{
		  this.renderer.setProperty(male_child_5_11, 'value', '');

	  }
  this.male_val_child_5_11 = reming_value;

  }


}

femaleChildValue_5_11(event){

  this.female_val_child_5_11 = event.target.value;
  const male_child_5_11 = this.el.nativeElement.querySelector('#male_child_5_11');

  console.log("PR"+male_child_5_11.value);
  console.log("This ad_val: "+this.val_child_5_11);
  const sumValue = Number(male_child_5_11.value || 0) + Number(this.female_val_child_5_11 || 0);
  console.log("sumValue: "+sumValue);

  if(sumValue > this.val_child_5_11){
	//   alert('Sum of male and femal value must be less then child 5 to 11');
		_notificaiton('error','Sum of male and femal value must be less then child 5 to 11');

	  const reming_value =  Number(this.val_child_5_11 || 0)-Number(male_child_5_11.value || 0);
	  const female_child_5_11 = this.el.nativeElement.querySelector('#female_child_5_11');
	  console.log("Reming Value: "+ reming_value);
	  if( reming_value >= 0){

		  this.renderer.setProperty(female_child_5_11, 'value', reming_value);
	  }else{
		  this.renderer.setProperty(female_child_5_11, 'value', '');

	  }

  this.female_val_child_5_11 = reming_value;

  }


}




buttonChild_12_16(event){

  this.val_child_12_16 = event.target.value;
  // const val = event.target.value;
  if(this.val_child_12_16 > 0){
	 this.button_add_male_child_12_16 = false;
	 this.button_add_female_child_12_16 = false
	 this.button_minus_male_child_12_16 = false;
	 this.button_minus_female_child_12_16 = false;
  //    this.input_male_adult_17_24 = false;
	this.addReceiverForm.get('male_child_12_16').enable();
	this.addReceiverForm.get('female_child_12_16').enable();


 }else{
	 this.button_add_male_child_12_16 = true;
	 this.button_add_female_child_12_16 = true;
	 this.button_minus_male_child_12_16 = true;
	 this.button_minus_female_child_12_16 = true;
  //    this.input_male_adult_17_24 = true;
	 this.addReceiverForm.get('male_child_12_16').disable();
	 this.addReceiverForm.get('female_child_12_16').disable();

 }

  // console.log('Input Value:', this.inputValue);
  const male_child_12_16 = this.el.nativeElement.querySelector('#male_child_12_16');
  this.renderer.setProperty(male_child_12_16, 'value', '');
  const female_child_12_16 = this.el.nativeElement.querySelector('#female_child_12_16');
  this.renderer.setProperty(female_child_12_16, 'value', '');

}



maleChildValue_12_16(event){

  this.male_val_child_12_16 = event.target.value;
  const female_child_12_16 = this.el.nativeElement.querySelector('#female_child_12_16');

  console.log("PR"+female_child_12_16.value);
  console.log("This ad_val: "+this.val_child_12_16);
  const sumValue = Number(female_child_12_16.value || 0) + Number(this.male_val_child_12_16 || 0);
  // console.log("sumValue: "+sumValue);

  if(sumValue > this.val_child_12_16){
	//   alert('Sum of male and femal value must be less then child 12 to 16');
		_notificaiton('error','Sum of male and femal value must be less then child 12 to 16');

	  const reming_value =  Number(this.val_child_12_16 || 0) - Number(female_child_12_16.value || 0);
	  const male_child_12_16 = this.el.nativeElement.querySelector('#male_child_12_16');
	  console.log("Reming Value: "+ reming_value);
	  console.log("Female Value: "+ female_child_12_16);
	  
	  if( reming_value >= 0){

		  this.renderer.setProperty(male_child_12_16, 'value', reming_value);
	  }else{
		  this.renderer.setProperty(male_child_12_16, 'value', '');

	  }
	  this.male_val_child_12_16 = reming_value;
  }




}

femaleChildValue_12_16(event){

  this.female_val_child_12_16 = event.target.value;
  const male_child_12_16 = this.el.nativeElement.querySelector('#male_child_12_16');

  console.log("PR"+male_child_12_16.value);
  console.log("This ad_val: "+this.val_child_12_16);
  const sumValue = Number(male_child_12_16.value || 0) + Number(this.female_val_child_12_16 || 0);
  console.log("sumValue: "+sumValue);

  if(sumValue > this.val_child_12_16){
	//   alert('Sum of male and femal value must be less then child 12 to 16');
		_notificaiton('error','Sum of male and femal value must be less then child 12 to 16');

	  const reming_value =  Number(this.val_child_12_16 || 0)-Number(male_child_12_16.value || 0);
	  const female_child_12_16 = this.el.nativeElement.querySelector('#female_child_12_16');
	  console.log("Reming Value: "+ reming_value);
	  if( reming_value >= 0){

		  this.renderer.setProperty(female_child_12_16, 'value', reming_value);
	  }else{
		  this.renderer.setProperty(female_child_12_16, 'value', '');

	  }

	  this.female_val_child_12_16 = reming_value;
  }


}
updatepetInformationVal(event){

	if(event.target.value == "cats"){
		
		if(event.target.checked){
			
			this.checked_cats = event.target.value;
			console.log('Pets Cats:'+event.target.value);
		}else{

			this.checked_cats = "none";

		}

	}

	if(event.target.value == "dogs"){

		if(event.target.checked){

			this.checked_dogs = "dogs";
		}else{

			this.checked_dogs = "none";

		}
	}

	if(event.target.value == "other"){

		if(event.target.checked){

			this.checked_pet_other = "other";
		}else{

			this.checked_pet_other = "none";

		}
	}
	this.petInformation = event.target.value;//(event.target as HTMLSelectElement).value;
	console.log('Pets:'+event.target.value);
	console.log('Pet Change Value: '+event.target.value);
	const petControl = this.addReceiverForm.get('other_pet_name');
    petControl.clearValidators();
    petControl.setValidators(this.getPetValidator());
    petControl.updateValueAndValidity();
  }
  getPetValidator(){
    return this.petInformation === 'other' ? [Validators.required] : null;

  }
 babyItemValue(event){

	// this.baby_item_value = 
	// this.baby_item_value = event.target.value;
	console.log("baby_item: "+event.target.checked);

	if(event.target.value == 'formula'){

		// this.babyItem[1].checked = false;
		this.babyItem[0].checked = true;
		if(event.target.checked){
			this.baby_item_value_formula = 'formula';
			const formulaControl = this.addReceiverForm.get('baby_formula_name');
			formulaControl.clearValidators();
			formulaControl.setValidators([Validators.required]);
			formulaControl.updateValueAndValidity();

		}else{

			this.baby_item_value_formula = 'none';
			const formulaControl = this.addReceiverForm.get('baby_formula_name');
			formulaControl.clearValidators();
			formulaControl.setValidators(null);
			formulaControl.updateValueAndValidity();
		}



		
	}
	if(event.target.value == 'napies'){

		this.babyItem[1].checked = true;
		if(event.target.checked){
			this.baby_item_value_nappies = 'napies';
			const napiesControl = this.addReceiverForm.get('baby_napies_size');
			napiesControl.clearValidators();
			napiesControl.setValidators([Validators.required]);
			napiesControl.updateValueAndValidity();
		}else{

			this.baby_item_value_nappies = 'none';
			const napiesControl = this.addReceiverForm.get('baby_napies_size');
			napiesControl.clearValidators();
			napiesControl.setValidators(null);
			napiesControl.updateValueAndValidity();
		}
		// this.babyItem[0].checked = false;

		


	}

	// const baby_item = this.el.nativeElement.querySelector('#baby_item');
	
	// this.renderer.setProperty(baby_item, 'value', event.target.value);
	// console.log("baby_item: "+event.target.value);


 }
shouldShowTextInput(): boolean {
  return (!this.wardslist || this.wardslist.length === 0) && !this.hideWard;
}

  removeFields(receiverForm){
	var receiver_removed_fieldsArray = [];
	var babyItem = 'no'
	let referral_main_reason = 0;
	var receiver_removed_fields = this.authService.getWebSetting('receiver_removed_fields');
	if(receiver_removed_fields != ''){
		receiver_removed_fieldsArray = receiver_removed_fields.split(',');
		console.log("FormValue:"+receiver_removed_fieldsArray);
		// receiver_removed_fieldsArray.forEach(function(item) {
		receiver_removed_fieldsArray.forEach((item) => {
			item = $.trim(item);
			console.log("Item:"+item);
			if(item !='dum' && item !='adults_male_female' && item != 'children_male_female' && item != 'adults' && item != 'children' && item != 'notesforcompany'){
				const field = receiverForm.controls[item];
				field.clearValidators();
			}

			if(item == 'referral_reason'){

				referral_main_reason =1;
			}

			if(item == 'location'){
				$(".location-collection").hide();
				this.hideCollactionLocation = true;
				const locationControl2 = this.addReceiverForm.get('location');
				 locationControl2.clearValidators();
			}

			if(item == 'line2'){
				// $(".ward-as-line2").hide();
                 this.hideWard = true;
				console.log("YESY Ward Come"+ item);
				$(".line-of-control").hide();
					$("#" + item + "-wardsec").hide();
					$("#" + item).hide();
				$("select[formControlName='"+item+"']").closest('.form-group').hide();
				$("select[name='"+item+"']").closest('.form-group').hide();
				$("input[formControlName='"+item+"']").closest('.form-group').hide();
				$("textarea[formControlName='"+item+"']").closest('.form-group').hide();
				
						setTimeout(() => {
				console.log(this.hideWard); // ✅ works fine
			}, 1000);
			}
			if(item == 'confirm_referral_information'){
				$("#confirm_referral_information_show_hide").hide();
				$(".confirm_referral_information_show_hide").hide();
			}
			
			if(item == 'pet'){

				$("#pet").hide();
				$(".pet").hide();
				
			}

			if(item == 'adults_male_female'){
				$("#adults_male_female").hide();
				$(".adults_male_female").hide();
				
			}

			if(item == 'adults'){

				$("#no_male_femal_adults").hide();
				$(".no_male_femal_adults").hide();
			}

			if(item == 'children'){

				$("#no_male_female_child").hide();
				$(".no_male_female_child").hide();
			}

			if(item == 'children_male_female'){
				$("#children_male_female").hide();
				$(".children_male_female").hide();

			}

			if(item == 'baby_item'){
				babyItem = 'yes'
				console.log('babyItem');
				$("input[formControlName='baby_formula_name']").closest('.form-group').hide();
				$("input[name='baby_formula_name']").closest('.form-group').hide();
				$("#baby_formula_name").closest('.form-group').hide();
				$("div[formArrayName='baby_formula_name']").hide();
				$(".baby_formula_name-sec").hide();
			}
	
			
				$("select[formControlName='"+item+"']").closest('.form-group').hide();
				$("select[name='"+item+"']").closest('.form-group').hide();
				$("input[formControlName='"+item+"']").closest('.form-group').hide();
				$("textarea[formControlName='"+item+"']").closest('.form-group').hide();
			$("div[formArrayName='" + item + "']").hide();			
				$("."+item+"-sec").hide();
				
			// if (item == 'line2') {
			// 	$("#" + item + "-wardsec").hide();
			// }

		
		});
		if(babyItem == 'yes'){

			this.baby_item_value = 'none';
			console.log("BabyItem:"+ this.baby_item_value);

		}

		if(referral_main_reason == 1){

			this.referral_main_reason = 1;
		}
	}
  }



clientType(value: number) {
	console.log("Type:"+value)
	

	if(value == 1){
		this.typeOther = 0;
		this.showTempTYpe = 'standered';
		const temptype = this.addReceiverForm.get('tempTypeStore');
		temptype.clearValidators();
		temptype.setValidators(this.getClientType());
		temptype.updateValueAndValidity();

		const temptypeOther = this.addReceiverForm.get('typeOther');
		temptypeOther.clearValidators();
		temptypeOther.setValidators(this.getotherTemtyple());
		temptypeOther.updateValueAndValidity();
	}

	if(value == 0){
		if(this.selectType == 'other'){

			this.typeOther = 1;
		}
		this.showTempTYpe = 'temp';
		const temptype = this.addReceiverForm.get('tempTypeStore');
		temptype.clearValidators();
		temptype.setValidators(this.getClientType());
		temptype.updateValueAndValidity();

		const temptypeOther = this.addReceiverForm.get('typeOther');
		temptypeOther.clearValidators();
		temptypeOther.setValidators(this.getotherTemtyple());
		temptypeOther.updateValueAndValidity();
	}

	


}

getotherTemtyple() {
	return this.typeOther === 1 ? [Validators.required] : null;
}

onTempType(e) {
	this.typeOther = 0;
	console.log('temptValue:'+e.target.value);
	console.log('temptValueChecked:'+e.target.checked);
	let tempnewValue = e.target.value;

	if(e.target.value == 'other' && e.target.checked){
		this.tempType[2].checked = true;
		this.tempType[0].checked = false;
		this.tempType[1].checked = false;
		this.typeOther = 1;
		
	}
	if(e.target.value == 'student' && e.target.checked){
		this.tempType[0].checked = true;
		this.tempType[1].checked = false;
		this.tempType[2].checked = false;
	}
	if(e.target.value == 'outsider' && e.target.checked){
		this.tempType[0].checked = false;
		this.tempType[1].checked = true;
		this.tempType[2].checked = false;
	}

	if(e.target.value == 'student' && !e.target.checked){
		
		this.tempType[0].checked = false;
		this.tempType[1].checked = true;
		tempnewValue = 'outsider';
	}
	
	if(e.target.value == 'outsider' && !e.target.checked){
		this.tempType[1].checked = false;
		this.tempType[0].checked = true;
		tempnewValue = 'student';
	}

	if(e.target.value == 'other' && !e.target.checked){
		
		
		this.tempType[2].checked = false;
		this.tempType[0].checked = true;
		tempnewValue = 'student';
	}

	this.selectType = tempnewValue;

	const temptypeOther = this.addReceiverForm.get('typeOther');
	temptypeOther.clearValidators();
	temptypeOther.setValidators(this.getotherTemtyple());
	temptypeOther.updateValueAndValidity();

	
	const tempvalue = this.el.nativeElement.querySelector('#tempValue');
	this.renderer.setProperty(tempvalue, 'value', e.target.value);
	this.storeTempTYpeData = tempnewValue;
	const temptype = this.addReceiverForm.get('tempTypeStore');
	temptype.clearValidators();
	temptype.setValidators(null);
	temptype.updateValueAndValidity();
	
	}
	
	showPopupPaymentNotification = false;

closeNotificationPopup() {
  this.showPopupPaymentNotification = false;
	}
	
	onSubmit(addReceiverForm: Receivers, submit_continue: number) {
		
	// 		const invalid = [];
	// const controls = this.addReceiverForm.controls;
	// for (const name in controls) {
	// 	if (controls[name].invalid) {
	// 		invalid.push(name);
	// 	}
	// }
	//   console.log(invalid);
	//   return;
	  //console.log(this.addReceiverForm.value);
	  this.showPopupPaymentNotification = true;
	  const planValueToNotify = this.addReceiverForm.get('plan').value;
	  if (planValueToNotify == 'standard') {
		  //alert('For standard plan £4.50 per week will be charged');		  
		  this.paymentNofiyMessage = 'For standard plan £4.50 per week will be charged';	
	  } else if (planValueToNotify == 'transition') { 
		  //alert('For transition plan first month will be Free, second month £2.50 and third month £3.50 will be charged');
		  this.paymentNofiyMessage = 'For transition plan first month will be Free, second month £2.50 and third month £3.50 will be charged';	
	  }else if (planValueToNotify == 'homeless') { 
		  //alert('For homeless plan £2.00 per week will be charged');
		  this.paymentNofiyMessage = 'For homeless plan £2.00 per week will be charged';
	  } else if (planValueToNotify == 'special_dispensation') { 
		  //alert('For special dispensation plan it is free for one-time use or special circumstances');
		  this.paymentNofiyMessage = 'For special dispensation plan it is free for one-time use or special circumstances';
		}
		
	  if ( !this.addReceiverForm.valid ) { return; }
	  $('#loader').show();  
	  let formData = new FormData();
      Object.entries(this.addReceiverForm.value).forEach(
        ([key, value]: any[]) => {
			  console.log("Key:  "+ key);
			if(key == 'dob'){
				formData.set(key, formatDate(value, 'ymd'));

			}
			if( key == 'registration_date' ){
				formData.set(key, formatDate(value, 'ymd'));
			  }else if( key == 'service_start_time' ){
				formData.set(key, formatDate(value, 'ymd'));
			  }else{
				formData.set(key, value);  
			  }
			  if(key  == 'extraHelp'){
				// extraHelpValue
				formData.set(key, this.extraHelpValue);  
				
			}

			if(key  == 'check_in_proccess'){
				// extraHelpValue
				formData.set(key, this.checkinProccessValue);  
				
			}

			if(key == 'id_seen'){
				formData.set(key, this.seenID);  

			}

			if(key == 'address_seen'){
				formData.set(key, this.seenAddress);  

			}
		  if(key == 'male_adult_17_24'){

			// console.log(formData.get(key));
			if(this.male_val_adult_17_24 == '' || this.male_val_adult_17_24 == 'null' || this.male_val_adult_17_24 == null){
				this.male_val_adult_17_24 = 0;
			}
			formData.set(key, this.male_val_adult_17_24);
		}
		if(key == 'female_adult_17_24'){

			if(this.female_val_adult_17_24 == '' || this.female_val_adult_17_24 == 'null' || this.female_val_adult_17_24 == null){
				this.female_val_adult_17_24 = 0;
			}

			formData.set(key, this.female_val_adult_17_24);
		}

		if(key = 'male_adult_25_64'){
			if(this.male_val_adult_25_64 == '' || this.male_val_adult_25_64 == 'null' || this.male_val_adult_25_64 == null){
				this.male_val_adult_25_64 = 0;
			}
			formData.set(key,this.male_val_adult_25_64);
		}
		  
		if(key = 'female_adult_25_64'){
			if(this.female_val_adult_25_64 == '' || this.female_val_adult_25_64 == 'null' || this.female_val_adult_25_64 == null){
				this.female_val_adult_25_64 = 0;
			}
			formData.set(key,this.female_val_adult_25_64);
		}

		if(key = 'male_adult_65'){
			if(this.male_val_adult_65 == '' || this.male_val_adult_65 == 'null' || this.male_val_adult_65 == null){
				this.male_val_adult_65 = 0;
			}
			formData.set(key,this.male_val_adult_65);
		}
		  
		if(key = 'female_adult_65'){
			if(this.female_val_adult_65 == '' || this.female_val_adult_65 == 'null' || this.female_val_adult_65 == null){
				this.female_val_adult_65 = 0;
			}
			formData.set(key,this.female_val_adult_65);
		}

		if(key = 'male_child_0_4'){
			if(this.male_val_child_0_4 == '' || this.male_val_child_0_4 == 'null' || this.male_val_child_0_4 == null){
				this.male_val_child_0_4 = 0;
			}
			formData.set(key, this.male_val_child_0_4);
		}

		if(key = 'female_child_0_4'){
			if(this.female_val_child_0_4 == '' || this.female_val_child_0_4 == 'null' || this.female_val_child_0_4 == null){
				this.female_val_child_0_4 = 0;
			}
			formData.set(key, this.female_val_child_0_4);
		}

		if(key = 'male_child_5_11'){
			if(this.male_val_child_5_11 == '' || this.male_val_child_5_11 == 'null' || this.male_val_child_5_11 == null){
				this.male_val_child_5_11 = 0;
			}
			formData.set(key, this.male_val_child_5_11);
		}
		if(key = 'female_child_5_11'){
			if(this.female_val_child_5_11 == '' || this.female_val_child_5_11 == 'null' || this.female_val_child_5_11 == null){
				this.female_val_child_5_11 = 0;
			}
			formData.set(key, this.female_val_child_5_11);
		}

		if(key = 'male_child_12_16'){
			if(this.male_val_child_12_16 == '' || this.male_val_child_12_16 == 'null' || this.male_val_child_12_16 == null){
				this.male_val_child_12_16 = 0;
			}
			formData.set(key, this.male_val_child_12_16);
		}
		if(key = 'female_child_12_16'){
			if(this.female_val_child_12_16 == '' || this.female_val_child_12_16 == 'null' || this.female_val_child_12_16 == null){
				this.female_val_child_12_16 = 0;
			}
			formData.set(key, this.female_val_child_12_16);
		}
		if(key = 'baby_item'){

			console.log("baby_item"+this.baby_item_value);

			formData.set(key,this.baby_item_value);
		}

		  
        }
      );
	  
	  let referrerid = this.route.snapshot.params['id'];
	  if( referrerid ) formData.set('referrer_id', referrerid);
	  if( this.is_receiver_company ) formData.set('receiver_type', '2');
	  this.receiversService.addReceiver(formData).subscribe(
		res => {
			//console.log(response);
			if( res.success ){
				this.error = false;
				if( submit_continue == 1 && res.receiver_id ){
					this.router.navigate(['/admin/donation-parcels/add/'+res.receiver_id]);
				}else{
					this.router.navigate(['/admin/receivers']);
				}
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
   validateServiceTime(event: any) {
    const enteredValue = event.target.value;
    if (+enteredValue > this.max_referral_service_limit) {
		debugger;
      this.addReceiverForm.get('service_time').setErrors({ maxValue: true });
    } else {
      this.addReceiverForm.get('service_time').setErrors(null);
    }
}
  // Cooking facility checkbox function
  get cookingFacilityArray() {
    return <FormArray>this.addReceiverForm.get('cooking_facility');
  }
  
  onCookingFacilityChecked(e) {
    const checkArray: FormArray = this.cookingFacilityArray;
    if (e.target.checked) {
		checkArray.clear();
	
		for( var j = 0; j < this.cookingFacilitiesData.length; j++ ){
			// if( e.target.value == 'none' ){
			// 	this.cookingFacilitiesData[j].checked = false;
			// 	if( this.cookingFacilitiesData[j].value == 'none' ){
			// 		this.cookingFacilitiesData[j].checked = true;
			// 		checkArray.push(new FormControl(this.cookingFacilitiesData[j].value));
			// 	}
			// }else{
			// 	this.cookingFacilitiesData[3].checked = false;
			// 	if( this.cookingFacilitiesData[j].checked == true ){
			// 		checkArray.push(new FormControl(this.cookingFacilitiesData[j].value));
			// 	}else if( this.cookingFacilitiesData[j].value == e.target.value ) {
			// 		this.cookingFacilitiesData[j].checked = true;
			// 		checkArray.push(new FormControl(this.cookingFacilitiesData[j].value));
			// 	}else{
			// 		this.cookingFacilitiesData[j].checked = false;
			// 	}
			// }
		
			this.cookingFaciltyOther = e.target.value;
			const cookingOtherNameControl = this.addReceiverForm.get('other_cooking_name');
			cookingOtherNameControl.clearValidators();
			cookingOtherNameControl.setValidators(this.getOtherCookingValidator());
			cookingOtherNameControl.updateValueAndValidity();

			if( e.target.value != 'other' ){
				this.cookingFacilitiesData[5].checked = false;

			}
			
			if( e.target.value == 'all' ){

				this.cookingFacilitiesData[5].checked = false;
				console.log("CooklingValue: "+ this.cookingFacilitiesData[j].value)
				if(this.cookingFacilitiesData[j].value != 'other'){

					this.cookingFacilitiesData[j].checked = true;
				}
              if(this.cookingFacilitiesData[j].value == 'other'){

					this.cookingFacilitiesData[j].checked = false;
				 }

				if(this.cookingFacilitiesData[j].value != 'all'){
					checkArray.push(new FormControl(this.cookingFacilitiesData[j].value));
				}
			}else{
				if(e.target.value == 'other'){
					checkArray.clear();
					this.cookingFacilitiesData[3].checked = false;
					console.log("Katel False 2");

					if(this.cookingFacilitiesData[j].value == 'other'){
						this.cookingFacilitiesData[j].checked = true;
						checkArray.push(new FormControl(this.cookingFacilitiesData[j].value));
					}else{
						this.cookingFacilitiesData[j].checked = false;
						console.log('Values: '+ this.cookingFacilitiesData[j].value);
					}
				}else{

					this.cookingFacilitiesData[4].checked = false;
				if( this.cookingFacilitiesData[j].checked == true ){
					checkArray.push(new FormControl(this.cookingFacilitiesData[j].value));
				}else if( this.cookingFacilitiesData[j].value == e.target.value ) {
					this.cookingFacilitiesData[j].checked = true;
					checkArray.push(new FormControl(this.cookingFacilitiesData[j].value));
				}else{
					this.cookingFacilitiesData[j].checked = false;
				}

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
	  
	  for( var j = 0; j < this.cookingFacilitiesData.length; j++ ){
		if( this.cookingFacilitiesData[j].value == e.target.value ) {
			this.cookingFacilitiesData[j].checked = false;
		}
	  }
	  
    }
  }

  onCookingFacilityunChecked(e){
	if(e.target.value != 'other' && e.target.value != 'all'){
		
		console.log('OnCLICKCOOKINB:'+e.target.value);
		this.cookingFacilitiesData[4].checked = false;

	}


  }
  getOtherCookingValidator(){
    return this.cookingFaciltyOther === 'other' ? [Validators.required] : null;

  }

//   onCookingFacilityChecked(e) {
//     const checkArray: FormArray = this.cookingFacilityArray;
//     if (e.target.checked) {
// 		checkArray.clear();
// 		for( var j = 0; j < this.cookingFacilitiesData.length; j++ ){
// 			if( e.target.value == 'none' ){
// 				this.cookingFacilitiesData[j].checked = false;
// 				if( this.cookingFacilitiesData[j].value == 'none' ){
// 					this.cookingFacilitiesData[j].checked = true;
// 					checkArray.push(new FormControl(this.cookingFacilitiesData[j].value));
// 				}
// 			}else{
// 				this.cookingFacilitiesData[3].checked = false;
// 				if( this.cookingFacilitiesData[j].checked == true ){
// 					checkArray.push(new FormControl(this.cookingFacilitiesData[j].value));
// 				}else if( this.cookingFacilitiesData[j].value == e.target.value ) {
// 					this.cookingFacilitiesData[j].checked = true;
// 					checkArray.push(new FormControl(this.cookingFacilitiesData[j].value));
// 				}else{
// 					this.cookingFacilitiesData[j].checked = false;
// 				}
// 			}
// 		}
//     } else {
//       let i: number = 0;
//       checkArray.controls.forEach((item: FormControl) => {
//         if (item.value == e.target.value) {
//           checkArray.removeAt(i);
//           return;
//         }
//         i++;
//       });
	  
// 	  for( var j = 0; j < this.cookingFacilitiesData.length; j++ ){
// 		if( this.cookingFacilitiesData[j].value == e.target.value ) {
// 			this.cookingFacilitiesData[j].checked = false;
// 		}
// 	  }
	  
//     }
//   }
extraHelp(value:number){

	this.extraHelpValue = value;
	
  }

  checkinProccess(value:number){

	this.checkinProccessValue = value;
	
  }

  getClientType() {
	return this.showTempTYpe === 'temp' ? [Validators.required] : null;
}
  onCheckboxChecked(e, name, checkData) {
    const checkArray: FormArray = <FormArray>this.addReceiverForm.get(name);
    if (e.target.checked) {
		checkArray.clear();
		for( var j = 0; j < checkData.length; j++ ){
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
  
  public isReferrerNumber(e){
		if (e.target.checked && this.referrer_detail && this.referrer_detail.person) {
			this.addReceiverForm.patchValue({'phone' : this.referrer_detail.person.phone});
		}else {
			this.addReceiverForm.patchValue({'phone' : ''});
		}
	} 
  
  public selectedValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.value});
  }
  public selectedWardValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.data[0].text});
  }
  public selectedLocationValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.data[0].id});
  }
//    selectedLocationValue(event: any, name: string, form: FormGroup): void {
// 	form.patchValue({ [name]: e.data[0].text });
//   }
  

  
 
}