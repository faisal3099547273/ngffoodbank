import { Component, OnInit,Renderer2, ElementRef  } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ReceiversService } from '../../../admin/receivers/receivers.service';
import { Receivers } from '../../../admin/receivers/receivers';
import { ukTelephoneValidator, ukPostcodeValidator } from '../../../shared/custom-validators';
import { Select2OptionData } from 'ng2-select2';
import { AuthenticationService } from '../../../authentication/authentication.service';
declare function formatDate(date, format): any;
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-edit-receiver',
  templateUrl: './edit-receiver.component.html',
  styleUrls: ['./edit-receiver.component.css']
})
export class EditReceiverComponent implements OnInit {
  
  title = 'Update Receiver';
  editReceiverForm: FormGroup;
  error:boolean = false;
   hideWard: boolean = false;
    hideCollactionLocation: boolean = false;
  max_parcel_recevied_m:any = "";
  error_message:string = "";
  today:any = new Date(); 
  max_referral_service_limit:any = "";
  default_referral_service_limit:any="";
  referrer_num:any = "";
  wardslist: Array<Select2OptionData>;
  startValueWard:any = '';
  response:any = [];
  petInformation:any="";
  cookingFaciltyOther:any="";
  cookingFaciltyOtherName:any ="";
  CookingmyArray:any = "";
  cookingField:any = "";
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
  baby_item_value:any = "";

  babyitenArray:any="";

  confirmationReferralInformation:any= '';
  firdayConfirmation:any = '';
  selectedPetOption:any = '';
  PersonStatus:any = 0;
  Toiletries:any = 0;
  Ethnicity:any = 0;
  ISEmployed:any = 0;
  DeliveryRequired:any = 0;
  DeliverFridaye:any = 0;
  AllergiesR:any = 0;
  BabyItemRequired:any = 0;
  EthnicityRequired:any = 0;
  SpokenLanguages:any = 0;
  ReferralReason:any = 0;
  ConfirmReferralInformation:any = 0;

  baby_item_value_formula:any="none";
  baby_item_value_nappies:any ="none";

  checked_dogs:any = "none";
  checked_cats:any = "none";
  checked_pet_other:any = "none";

  EthnicityData : Array<any> = [
		'British','English' ,'Northern Irish','Scottish Welsh','Irish','Irish Traveller or Gypsy','European' ,'Another white background', 'Bangladesh','Chinese','Indian','Pakistani','Another Asian background','African','Caribbean','Another Black Background','Asian and White','Black African and white','Another mixed background','Another ethnic background','Prefer not to say'];
  referrers: Array<Select2OptionData>;
  public startValue: string = '';
  receiver: any;
  cookingFacilitiesData: Array<any> = [
    { name: "Microwave", value: "microwave", checked: false },
	{ name: "Oven", value: "oven", checked: false },
	{ name: "Hob", value: "hob", checked: false },
	{ name: "Kettle", value: "kettle" },
	// { name: "None", value: "none", checked: true }
	{ name: "All", value: "all", },
	{ name: "Other", value: "other", }
  ];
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
	{name: "Cats", value: "cats",selected:false},
	{name: "Dogs", value: "dogs",selected: false},
	{name: "Other", value: "other" , selected:true},
  ];
//  referralReasonsData: Array<any> = [
//     { name: "Benefit Changes", value: "Benefit Changes", checked: false },
// 	{ name: "Benefit Delays", value: "Benefit Delays", checked: false },
// 	{ name: "Low Income", value: "Low Income", checked: false },
// 	{ name: "Refused short term benefit advance", value: "Refused short term benefit advance", checked: false },
// 	{ name: "Delayed Wages", value: "Delayed Wages", checked: false },
// 	{ name: "Debt", value: "Debt", checked: false },
// 	{ name: "Domestic Abuse", value: "Domestic Abuse", checked: false },
// 	{ name: "Homeless", value: "Homeless", checked: false },
// 	{ name: "No recourse to public funds", value: "No recourse to public funds", checked: false },
// 	{ name: "Sickness / Ill Health", value: "Sickness / Ill Health", checked: false },
// 	{ name: "Child holiday meals", value: "Child holiday meals", checked: false },
// 	{ name: "Universal Credit", value: "Universal Credit", checked: false },
// 	{ name: "Tax Credit", value: "Tax Credit", checked: false },
// 	{ name: "Pension Credit", value: "Pension Credit", checked: false },
// 	{ name: "JSA", value: "JSA", checked: false }
//   ];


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

  
  
  babyItem:Array<any> = [
	{name: "Formula",value: "formula"},
	{name: "Nappies",value: "napies"}
  ];
  constructor(private titleService: Title, private route: ActivatedRoute, private router: Router, private authService: AuthenticationService, private formBuilder: FormBuilder, private receiverService: ReceiversService,private renderer: Renderer2, private el: ElementRef) { }

  ngOnInit() {
	this.max_referral_service_limit = this.authService.getWebSetting('max_referral_service_limit')?this.authService.getWebSetting('max_referral_service_limit'):4;	
	this.default_referral_service_limit = this.authService.getWebSetting('default_referral_service_limit')?this.authService.getWebSetting('default_referral_service_limit'):4;	
	this.max_parcel_recevied_m = this.authService.getWebSetting('max_parcel_recevied')?this.authService.getWebSetting('max_parcel_recevied'):4;	  

	this.title = this.authService.generatePageTitle( this.title );  
	this.titleService.setTitle(this.title);
    this.validateReceiverForm();
	let id = this.route.snapshot.params['id'];
	this.referrer_num = this.authService.getUserPhone();

	this.receiverService.listWards().subscribe(
		data => {
			this.wardslist = data;
		}
	);
	
    this.receiverService.editReceiver(id).subscribe(
		data => {
			this.receiver = data;
			
			if(this.receiver.pet_name !=''){
				
				this.petData[2].checked = true;
			this.checked_pet_other = 'other';
		}
		if(this.receiver.cat != ''){
			
			this.petData[0].checked = true;
			this.checked_cats = 'cats';
		}
		if(this.receiver.dog != ''){
			
			this.petData[1].checked = true;
			this.checked_dogs = 'dogs';
		}
	    this.CookingmyArray =	this.receiver.cooking_facility.split(',');
		// console.log(this.CookingmyArray);
		this.CookingmyArray.forEach(element => {
			
			console.log("Element: "+ element);
		  if(element == 'microwave' || element=="oven" || element=="hob" || element == "kettle" ){
			  
			  this.receiver.cooking_facility_name = '';
			  
			}else{
				this.receiver.cooking_facility_name = this.receiver.cooking_facility;
			
				const cookingOtherNameControl = this.editReceiverForm.get('other_cooking_name');
				cookingOtherNameControl.clearValidators();
				cookingOtherNameControl.setValidators(this.getOtherCookingValidator());
				cookingOtherNameControl.updateValueAndValidity();
				
			}

			
		});
		// this.validateaddReferrerForm();
		this.editReceiverForm.patchValue({
			dob: (this.receiver.person.dob !== null)?new Date(this.receiver.person.dob):'',

			title: this.receiver.person.title,
			gender: this.receiver.gender,
			first_name: this.receiver.person.first_name,
			last_name: this.receiver.person.last_name,
			email: this.receiver.person.email,
			is_employed: this.receiver.is_employed,
			phone: this.receiver.person.phone,
			line1: this.receiver.person.line1,
			line2: this.receiver.person.line2, 
			postcode: this.receiver.person.postcode,
			city: this.receiver.person.city,
			adult_17_24: this.receiver.adult_17_24,
			male_adult_17_24: this.receiver.male_adult_17_24,
			female_adult_17_24: this.receiver.female_adult_17_24,
			adult_25_64: this.receiver.adult_25_64, 
			male_adult_25_64: this.receiver.male_adult_25_64, 
			female_adult_25_64: this.receiver.female_adult_25_64, 
			adult_65: this.receiver.adult_65, 
			male_adult_65: this.receiver.male_adult_65, 
			female_adult_65: this.receiver.female_adult_65, 
			child_0_4: this.receiver.child_0_4, 
			male_child_0_4: this.receiver.male_child_0_4, 
			female_child_0_4: this.receiver.female_child_0_4, 
			child_5_11: this.receiver.child_5_11, 
			male_child_5_11: this.receiver.male_child_5_11, 
			female_child_5_11: this.receiver.female_child_5_11, 
			child_12_16: this.receiver.child_12_16,
			male_child_12_16: this.receiver.male_child_12_16,
			female_child_12_16: this.receiver.female_child_12_16,
			ethnicity: this.receiver.ethnicity,
			delivery_required: this.receiver.delivery_required,
			spoken_languages: this.receiver.spoken_languages,
			max_parcel_recevied: this.receiver.max_parcel_recevied, 
			allergies: this.receiver.allergies,
			confirm_referral_information:this.receiver.confirm_referral_information,
			deliver_friday:this.receiver.deliver_friday,
			parcel_devliver_Instructions:this.receiver.parcel_devliver_Instructions,
			notesforcompany: this.receiver.notesforcompany,
			other_cooking_name:this.receiver.cooking_facility_name,
			baby_formula_name:this.receiver.formula_name,
			baby_napies_size:this.receiver.napies_size,
			is_referrer_number: this.receiver.person.is_referrer_number,
		
			pet:this.receiver.pet_name,
			dog:this.receiver.dog,
			cat:this.receiver.cat,
			other_pet:this.receiver.pet_number,
			other_pet_name:this.receiver.pet_name,

			
		});

		if(this.receiver.pet_name == 'none'){
			this.petData[2].checked = false;
			this.checked_pet_other = '';
		}
		
		let wardtext = this.receiver.person.line2;
		this.wardslist.forEach(item =>  {
			if(item.text == wardtext){
				this.startValueWard = item.id;	
			}
		});
// 
		if( this.receiver.referrers.length > 0 ){
		// 

			this.editReceiverForm.patchValue({
				service_time: this.receiver.referrers[0].pivot.service_time,
				service_start_time: (this.receiver.referrers[0].pivot.service_start_time !== null)?new Date(this.receiver.referrers[0].pivot.service_start_time):'',
				
			});

			this.editReceiverForm.setControl('referral_reason', this.setExistingCheckbox( this.receiver.referrers[0].pivot.referral_reason, this.referralReasonsData, 'referral_reason' ));			
			this.editReceiverForm.get("service_time").setValidators([Validators.required, Validators.pattern("^[0-9]*$"), Validators.max(this.max_referral_service_limit)]);
			this.editReceiverForm.get("service_start_time").setValidators([Validators.required]);
			

		}
		
		if( this.receiver.person.status == 1 ){
			console.log("service_start_time: ");
			this.editReceiverForm.get("cooking_facility").setValidators([]);
			this.editReceiverForm.get("gender").setValidators([]);
			this.editReceiverForm.get("email").setValidators([]);
			this.editReceiverForm.get("title").setValidators([]);
			this.editReceiverForm.get("first_name").setValidators([]);
			this.editReceiverForm.get("last_name").setValidators([]);
			this.editReceiverForm.get("ethnicity").setValidators([]);
			this.editReceiverForm.get("is_employed").setValidators([]);
			this.editReceiverForm.get("delivery_required").setValidators([]);
			this.editReceiverForm.get("service_time").setValidators([]);
			this.editReceiverForm.get("referral_reason").setValidators([]);
		}
		this.CookingmyArray = this.receiver.cooking_facility.split(',');
		// console.log(this.CookingmyArray);
		this.CookingmyArray.forEach(element => {
			
		console.log("Element: "+ element);
		  if(element == 'microwave' || element=="oven" || element=="hob" || element == "kettle" ){

			this.cookingField = this.receiver.cooking_facility;
			// this.cookingFaciltyOther = '';

		  }else{
			this.cookingField =  'other';
			this.cookingFaciltyOther = 'other'
		  }

		});

		if(this.receiver.formula_name != '' && this.receiver.formula_name != null){
				this.babyItem[0].checked = true;
				this.baby_item_value_formula = 'formula';
	
			}else{
				this.babyItem[0].checked = false;
				this.baby_item_value_formula = '';
			}
	
			if(this.receiver.napies_size != ''  && this.receiver.napies_size != null){
				this.babyItem[1].checked = true;
				this.baby_item_value_nappies = 'napies';
	
			}else{
				this.babyItem[1].checked = false;
				this.baby_item_value_nappies = '';
			}


		this.babyitenArray = this.receiver.baby_item;
		console.log("babyItem:"+ this.babyitenArray);

		this.val_adult_17_24 = this.receiver.adult_17_24;	
		this.male_val_adult_17_24 =this.receiver.male_adult_17_24;
		this.val_adult_25_64 = this.receiver.adult_25_64;
		this.male_val_adult_25_64 = this.receiver.male_adult_25_64;
		this.val_adult_65 = this.receiver.adult_65;
		this.male_val_adult_65 = this.receiver.male_adult_65;

	
		this.female_val_adult_17_24 =this.receiver.female_adult_17_24;
		this.female_val_adult_25_64 = this.receiver.female_adult_25_64;
		this.female_val_adult_65 = this.receiver.female_adult_65;

		this.val_child_0_4 = this.receiver.child_0_4;
		this.male_val_child_0_4 = this.receiver.male_child_0_4;
		this.val_child_5_11 = this.receiver.child_5_11;
		this.male_val_child_5_11 = this.receiver.male_child_5_11;
		this.val_child_12_16 = this.receiver.child_12_16;
		this.male_val_child_12_16 = this.receiver.male_child_12_16;

		this.female_val_child_0_4 = this.receiver.female_child_0_4;
		this.female_val_child_5_11 = this.receiver.female_child_5_11;
		this.female_val_child_12_16 = this.receiver.female_child_12_16;
		
		// this.editReceiverForm.setControl('cooking_facility', this.setExistingCookingFacilities( this.receiver.cooking_facility ));
		this.editReceiverForm.setControl('baby_item', this.setExistingBayItem(2));
		this.editReceiverForm.setControl('cooking_facility', this.setExistingCookingFacilities(this.cookingField ));
		this.editReceiverForm.setControl('toiletries', this.setExistingCheckbox( this.receiver.toiletries, this.toiletriesData, 'toiletries' ));
		this.editReceiverForm.setControl('diet_items', this.setExistingCheckbox( this.receiver.diet_items, this.dietItemsData, 'diet_items' ));
		this.editReceiverForm.setControl('incomesource', this.setExistingCheckboxIncom( this.receiver.income_source, this.incomeSource, 'incomesource' ));
			this.editReceiverForm.setControl('referralservice', this.setExistingCheckboxIncom( this.receiver.referral_service, this.referralService, 'referralservice' ));
		$('#loader').hide();

	  },
	  () => {
		  $('#loader').hide();  
	  }
    )
  }

    setExistingCheckboxIncom( Arr: string, dataArray, name): FormArray {
	const checkArray: FormArray = <FormArray>this.editReceiverForm.get(name);
	console.log('FormArray'+checkArray);
	console.log("DBARRAY: "+Arr);
	let selectedArr = [];
	if(Arr != null){
		selectedArr = Arr.split(',');
	}	 
	dataArray.map(function (data, index) {
		if( selectedArr.indexOf(data.value) >= 0 ){
			data.checked = true;
			checkArray.push(new FormControl(data.value));
		}
			
	 });
	return checkArray;
  }
	 

  setExistingBayItem(value: number):FormArray{
	   const checkArray: FormArray = this.babyItemArray;
		for( var j = 0; j < this.babyItem.length; j++ ){
			console.log('baby_item_arraY: '+ this.babyItem[j].value);
			if(this.babyItem[j].value== this.babyitenArray){

				this.babyItem[j].checked = true;
				this.baby_item_value = this.babyitenArray;
			}
		}

		return checkArray;
	
 }
  
  setExistingCookingFacilities( cookingFacilityArr: any ): FormArray {
	 const checkArray: FormArray = this.cookingFacilityArray;
	 var selectedCookingFacilityArr = cookingFacilityArr.split(',');
	 this.cookingFacilitiesData.map(function (data, index) {
		if( selectedCookingFacilityArr.indexOf(data.value) >= 0 ){
			data.checked = true;
			checkArray.push(new FormControl(data.value));
		}
	 });
	 
	 return checkArray;
  }
  setExistingCheckbox( Arr: any, dataArray, name): FormArray {
	 const checkArray: FormArray = <FormArray>this.editReceiverForm.get(name);
	 var selectedArr = Arr.split(',');
	 dataArray.map(function (data, index) {
		if( selectedArr.indexOf(data.value) >= 0 ){
			data.checked = true;
			checkArray.push(new FormControl(data.value));
		}
	 });	 
	 return checkArray;
  } 

  get fbc() { return this.editReceiverForm.controls; }
  
  validateReceiverForm():void{
	  this.editReceiverForm = this.formBuilder.group({
		title: ['', [Validators.required]],
		first_name: ['', [Validators.required]],
		gender: ['', [Validators.required]],
		plan: ['', [Validators.required]],
		last_name: ['', [Validators.required]],
		is_employed: ['', [Validators.required]],
		email: ['', [Validators.email]], 
		phone: ['', [Validators.required, ukTelephoneValidator]], 
		line1: ['', [Validators.required]],
		line2: ['', [Validators.required]], 
		postcode: ['', [Validators.required, ukPostcodeValidator]], 
		city: ['', [Validators.required]], 
		// adult_17_24: [''], 
		// adult_25_64: [''], 
		// adult_65: [''], 
		// child_0_4: [''], 
		// child_5_11: [''], 
		// child_12_16: [''],
		dob:['',[Validators.required]],
		adult_17_24: [''], 
		male_adult_17_24: [''], 
		female_adult_17_24: [''], 
		adult_25_64: [''], 
		male_adult_25_64: [''], 
		female_adult_25_64: [''], 
		adult_65: [''], 
		male_adult_65: [''], 
		female_adult_65: [''], 
		location: [''],
		child_0_4: [''],
		male_child_0_4: [''],
	    female_child_0_4: [''],
		child_5_11: [''], 
		male_child_5_11: [''], 
		female_child_5_11: [''], 
		child_12_16: [''],
		male_child_12_16: [''],
		female_child_12_16: [''],
		max_parcel_recevied: [],
		ethnicity: ['', [Validators.required]],
		pet: [''],
		cat:[''],
		dog:[''],
		other_pet:[''],
		other_pet_name:[''],
		cooking_facility: this.formBuilder.array([], [Validators.required]),
		other_cooking_name:[''],
		diet_items: this.formBuilder.array([]),
		toiletries: this.formBuilder.array([]),
		allergies : [''],
		notesforcompany : [''],
		delivery_required: ['1', [Validators.required]], 
		spoken_languages: [''],
		service_time: [''],
		service_start_time: [''],
		is_referrer_number: [''],
		referral_reason: this.formBuilder.array([], [Validators.required]),
		confirm_referral_information:true,//[true, Validators.requiredTrue],
		deliver_friday:true,//[true, Validators.requiredTrue],
		parcel_devliver_Instructions:[''],
		baby_item:[''],
		baby_formula_name:[''],
		baby_napies_size:[''],
		id_seen:['0'],
		address_seen:['0'],
		check_in_proccess:['1', [Validators.required]],
		type:['1', [Validators.required]],
			incomesource: this.formBuilder.array([],[Validators.required]),
			referralservice: this.formBuilder.array([]),
	  });

	  this.editReceiverForm.get('male_adult_17_24').disable();
	  this.editReceiverForm.get('female_adult_17_24').disable();
	  this.editReceiverForm.get('male_adult_25_64').disable();
	  this.editReceiverForm.get('female_adult_25_64').disable();
	  this.editReceiverForm.get('male_adult_65').disable();
	  this.editReceiverForm.get('female_adult_65').disable();


	  this.editReceiverForm.get('male_child_0_4').disable();
	  this.editReceiverForm.get('female_child_0_4').disable();
	  this.editReceiverForm.get('male_child_5_11').disable();
	  this.editReceiverForm.get('female_child_5_11').disable();
	  this.editReceiverForm.get('male_child_12_16').disable();
	  this.editReceiverForm.get('female_child_12_16').disable();
	this.removeFields(this.editReceiverForm);	
  }	

//       validateaddReferrerForm():void{
// 	  this.editReceiverForm = this.formBuilder.group({
// 			// referrer_id: ['', [Validators.required]],
// 			service_time: [this.max_referral_service_limit, [Validators.required, Validators.pattern("^[0-9]*$")]],
// 			// max_parcel_recevied: [this.max_parcel_recevied_m, [Validators.required, Validators.pattern("^[0-9]*$")]],
// 			service_start_time: ['', [Validators.required]],
// 			// referral_reason: this.formBuilder.array([]),
// 	  });
// 	//   this.editReceiverForm.get("referral_reason").setValidators([Validators.required]);
//   }

  buttonAdult_17_24(event){

	this.val_adult_17_24 = event.target.value;
  // const val = event.target.value;
  if(this.val_adult_17_24 > 0){
	 this.button_add_male_adult_17_24 = false;
	 this.button_add_female_adult_17_24 = false
	 this.button_minus_male_adult_17_24 = false;
	 this.button_minus_female_adult_17_24 = false;
  //    this.input_male_adult_17_24 = false;
	this.editReceiverForm.get('male_adult_17_24').enable();
	this.editReceiverForm.get('female_adult_17_24').enable();


 }else{
	 this.button_add_male_adult_17_24 = true;
	 this.button_add_female_adult_17_24 = true;
	 this.button_minus_male_adult_17_24 = true;
	 this.button_minus_female_adult_17_24 = true;
  //    this.input_male_adult_17_24 = true;
	 this.editReceiverForm.get('male_adult_17_24').disable();
	 this.editReceiverForm.get('female_adult_17_24').disable();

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
	this.editReceiverForm.get('male_adult_25_64').enable();
	this.editReceiverForm.get('female_adult_25_64').enable();


 }else{
	 this.button_add_male_adult_25_64 = true;
	 this.button_add_female_adult_25_64 = true;
	 this.button_minus_male_adult_25_64 = true;
	 this.button_minus_female_adult_25_64 = true;
  //    this.input_male_adult_17_24 = true;
	 this.editReceiverForm.get('male_adult_25_64').disable();
	 this.editReceiverForm.get('female_adult_25_64').disable();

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
	this.editReceiverForm.get('male_adult_65').enable();
	this.editReceiverForm.get('female_adult_65').enable();


 }else{
	 this.button_add_male_adult_65 = true;
	 this.button_add_female_adult_65 = true;
	 this.button_minus_male_adult_65 = true;
	 this.button_minus_female_adult_65 = true;
  //    this.input_male_adult_17_24 = true;
	 this.editReceiverForm.get('male_adult_65').disable();
	 this.editReceiverForm.get('female_adult_65').disable();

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
	this.editReceiverForm.get('male_child_0_4').enable();
	this.editReceiverForm.get('female_child_0_4').enable();


 }else{
	 this.button_add_male_child_0_4 = true;
	 this.button_add_female_child_0_4 = true;
	 this.button_minus_male_child_0_4 = true;
	 this.button_minus_female_child_0_4 = true;
  //    this.input_male_adult_17_24 = true;
	 this.editReceiverForm.get('male_child_0_4').disable();
	 this.editReceiverForm.get('female_child_0_4').disable();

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
	this.editReceiverForm.get('male_child_5_11').enable();
	this.editReceiverForm.get('female_child_5_11').enable();


 }else{
	 this.button_add_male_child_5_11 = true;
	 this.button_add_female_child_5_11 = true;
	 this.button_minus_male_child_5_11 = true;
	 this.button_minus_female_child_5_11 = true;
  //    this.input_male_adult_17_24 = true;
	 this.editReceiverForm.get('male_child_5_11').disable();
	 this.editReceiverForm.get('female_child_5_11').disable();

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
	this.editReceiverForm.get('male_child_12_16').enable();
	this.editReceiverForm.get('female_child_12_16').enable();


 }else{
	 this.button_add_male_child_12_16 = true;
	 this.button_add_female_child_12_16 = true;
	 this.button_minus_male_child_12_16 = true;
	 this.button_minus_female_child_12_16 = true;
  //    this.input_male_adult_17_24 = true;
	 this.editReceiverForm.get('male_child_12_16').disable();
	 this.editReceiverForm.get('female_child_12_16').disable();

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

babyItemValue(event){

	// this.baby_item_value = 
	// this.baby_item_value = event.target.value;
	console.log("baby_item: "+event.target.checked);

	if(event.target.value == 'formula'){

		// this.babyItem[1].checked = false;
		this.babyItem[0].checked = true;
		if(event.target.checked){
			this.baby_item_value_formula = 'formula';
			const formulaControl = this.editReceiverForm.get('baby_formula_name');
			formulaControl.clearValidators();
			formulaControl.setValidators([Validators.required]);
			formulaControl.updateValueAndValidity();

		}else{

			this.baby_item_value_formula = 'none';
			const formulaControl = this.editReceiverForm.get('baby_formula_name');
			formulaControl.clearValidators();
			formulaControl.setValidators(null);
			formulaControl.updateValueAndValidity();
		}



		
	}
	if(event.target.value == 'napies'){

		this.babyItem[1].checked = true;
		if(event.target.checked){
			this.baby_item_value_nappies = 'napies';
			const napiesControl = this.editReceiverForm.get('baby_napies_size');
			napiesControl.clearValidators();
			napiesControl.setValidators([Validators.required]);
			napiesControl.updateValueAndValidity();
		}else{

			this.baby_item_value_nappies = 'none';
			const napiesControl = this.editReceiverForm.get('baby_napies_size');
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
	let PersonStatus = 0;
	let Toiletries = 0;
    let Ethnicity = 0; 
	let ISEmployed = 0;
	let DeliveryRequired = 0;
	let DeliverFridaye = 0;
	let AllergiesR = 0;
	let BabyItemRequired = 0;
	let EthnicityRequired = 0;
	let SpokenLanguages = 0;
	let ReferralReason = 0;
	let ConfirmReferralInformation = 0;
	// PersonStatus
	const thisdata = this;
	var receiver_removed_fields = this.authService.getWebSetting('receiver_removed_fields');
	if(receiver_removed_fields != ''){
		receiver_removed_fieldsArray = receiver_removed_fields.split(',');
		console.log("FormValue:"+receiver_removed_fieldsArray);
		receiver_removed_fieldsArray.forEach(function(item) {
			item = $.trim(item);
			console.log("Item:"+item);
			if(item != 'dum' && item !='adults_male_female' && item != 'children_male_female' && item != 'adults' && item != 'children'){
				const field = receiverForm.controls[item];
				field.clearValidators();
			}

			
			if(item == 'line2'){
				// $(".ward-as-line2").hide();
                 thisdata.hideWard = true;
				console.log("YESY Ward Come"+ item);
				$(".line-of-control").hide();
					$("#" + item + "-wardsec").hide();
					$("#" + item).hide();
				$("select[formControlName='"+item+"']").closest('.form-group').hide();
				$("select[name='"+item+"']").closest('.form-group').hide();
				$("input[formControlName='"+item+"']").closest('.form-group').hide();
				$("textarea[formControlName='"+item+"']").closest('.form-group').hide();
				
						setTimeout(() => {
				console.log(thisdata.hideWard); // ✅ works fine
			}, 1000);
		}

		
			if(item == 'location'){
				$(".location-collection").hide();
				thisdata.hideCollactionLocation = true;
				const locationControl2 = thisdata.editReceiverForm.get('location');
				 locationControl2.clearValidators();
			}



			if(item == 'adults_male_female'){
				$("#adults_male_female").hide();
				$(".adults_male_female").hide();
				
			}

			if(item == 'pet'){

				$("#pet").hide();
				$(".pet").hide();
				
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

			if(item == 'cooking_facility'){
				PersonStatus =1;
			}

			if(item == 'toiletries'){
				Toiletries =1;
			}
			if(item == 'diet_items'){
				Ethnicity =1;
			}

			if(item == 'is_employed'){
				ISEmployed =1;
			}

			if(item == 'delivery_required'){
				DeliveryRequired =1;
			}
	
			if(item == 'deliver_friday'){
				DeliverFridaye =1;
			}
			if(item == 'allergies'){
				AllergiesR =1;
			}
			if(item == 'baby_item'){
				BabyItemRequired =1;
			}

			if(item == 'ethnicity'){
				EthnicityRequired =1;
			}

			if(item == 'spoken_languages'){
				SpokenLanguages =1;
			}
			if(item == 'referral_reason'){
				ReferralReason =1;
			}
			if(item == 'confirm_referral_information'){
				ConfirmReferralInformation =1;
			}
				$("select[formControlName='"+item+"']").closest('.form-group').hide();
				$("select[name='"+item+"']").closest('.form-group').hide();
				$("input[formControlName='"+item+"']").closest('.form-group').hide();
				$("textarea[formControlName='"+item+"']").closest('.form-group').hide();
				$("div[formArrayName='"+item+"']").hide();
				$("."+item+"-sec").hide();
			
		
		});
		if(babyItem == 'yes'){

			this.baby_item_value = 'none';
		}
		if(PersonStatus == 1){
			this.PersonStatus =1;
			console.log("PersonStatus: "+this.PersonStatus)
		}

		if(Toiletries == 1){
			this.Toiletries =1;
			console.log("PersonStatus: "+this.Toiletries)
		}

		if(Ethnicity == 1){
			this.Ethnicity =1;
			console.log("PersonStatus: "+this.Ethnicity)
		}

		if(ISEmployed == 1){
			this.ISEmployed =1;
			console.log("PersonStatus: "+this.ISEmployed)
		}

		if(DeliveryRequired == 1){
			this.DeliveryRequired =1;
			console.log("PersonStatus: "+this.DeliveryRequired)
		}

		if(DeliverFridaye == 1){
			this.DeliverFridaye =1;
			console.log("PersonStatus: "+this.DeliverFridaye)
		}

		if(AllergiesR == 1){
			this.AllergiesR =1;
			console.log("PersonStatus: "+this.AllergiesR)
		}

		if(BabyItemRequired == 1){
			this.BabyItemRequired =1;
			console.log("PersonStatus: "+this.BabyItemRequired)
		}

		if(EthnicityRequired == 1){
			this.EthnicityRequired =1;
			console.log("PersonStatus: "+this.EthnicityRequired)
		}

		if(SpokenLanguages == 1){
			this.SpokenLanguages =1;
			console.log("PersonStatus: "+this.SpokenLanguages)
		}

		if(ReferralReason == 1){
			this.ReferralReason =1;
			console.log("PersonStatus: "+this.ReferralReason)
		}
		if(ConfirmReferralInformation == 1){
			this.ConfirmReferralInformation =1;
			console.log("PersonStatus: "+this.ConfirmReferralInformation)
		}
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
	const petControl = this.editReceiverForm.get('other_pet_name');
    petControl.clearValidators();
    petControl.setValidators(this.getPetValidator());
    petControl.updateValueAndValidity();
  }


  getPetValidator(){
    return this.petInformation === 'other' ? [Validators.required] : null;

  }

  confirmReferralInformation(event){

	  if(event.target.checked){
		console.log('confirmReferralInformation: '+ event.target.checked);

		const confirmREinfoControl = this.editReceiverForm.get('confirm_referral_information');
		confirmREinfoControl.clearValidators();
		confirmREinfoControl.setValidators(null);
		confirmREinfoControl.updateValueAndValidity();
	}else{

		const confirmREinfoControl = this.editReceiverForm.get('confirm_referral_information');
		confirmREinfoControl.clearValidators();
		confirmREinfoControl.setValidators([Validators.requiredTrue]);
		confirmREinfoControl.updateValueAndValidity();
	}
  }

  firdayConfirm(event){

	if(event.target.checked){
		console.log('confirmReferralInformation: '+ event.target.checked);

		const firdayConfirm = this.editReceiverForm.get('deliver_friday');
		firdayConfirm.clearValidators();
		firdayConfirm.setValidators(null);
		firdayConfirm.updateValueAndValidity();
	}else{

		const firdayConfirm = this.editReceiverForm.get('deliver_friday');
		firdayConfirm.clearValidators();
		firdayConfirm.setValidators([Validators.requiredTrue]);
		firdayConfirm.updateValueAndValidity();
	}
  }
  onSubmit(editReceiverForm:Receivers){
   	// 	const invalid = [];
	// const controls = this.editReceiverForm.controls;
	
	// for (const name in controls) {
	// 	if (controls[name].invalid) {
	// 		invalid.push(name);
	// 	}
	// }
	//   console.log(invalid);
	//   return;
	if (this.editReceiverForm.invalid) { return; }
	$('#loader').show();
    let id = this.route.snapshot.params['id'];
    
	const formData = new FormData();
	Object.entries(this.editReceiverForm.value).forEach(
		([key, value]: any[]) => {
		  if( key == 'service_start_time' ){
			formData.set(key, formatDate(value, 'ymd'));
		  }else{
			formData.set(key, value);  
		  }
		  if(key == 'male_adult_17_24'){

			// console.log(formData.get(key));
			formData.set(key, this.male_val_adult_17_24);
		}
		if(key == 'female_adult_17_24'){

			formData.set(key, this.female_val_adult_17_24);
		}

		if(key = 'male_adult_25_64'){

			formData.set(key,this.male_val_adult_25_64);
		}
		  
		if(key = 'female_adult_25_64'){

			formData.set(key,this.female_val_adult_25_64);
		}

		if(key = 'male_adult_65'){

			formData.set(key,this.male_val_adult_65);
		}
		  
		if(key = 'female_adult_65'){

			formData.set(key,this.female_val_adult_65);
		}

		if(key = 'male_child_0_4'){
			formData.set(key, this.male_val_child_0_4);
		}

		if(key = 'female_child_0_4'){
			formData.set(key, this.female_val_child_0_4);
		}

		if(key = 'male_child_5_11'){
			formData.set(key, this.male_val_child_5_11);
		}
		if(key = 'female_child_5_11'){
			formData.set(key, this.female_val_child_5_11);
		}

		if(key = 'male_child_12_16'){
			formData.set(key, this.male_val_child_12_16);
		}
		if(key = 'female_child_12_16'){
			formData.set(key, this.female_val_child_12_16);
		}
		if(key = 'baby_item'){

			console.log("baby_item Value NAN");

			formData.set(key,this.baby_item_value);
		}

		}
	);
	if( this.receiver.referrers.length > 0 ){
		formData.set('referrer_id', this.receiver.referrers[0].id);
	}	
	this.receiverService.updateReceiver(id, formData).subscribe(
		res => {
			if( res.success ){
				this.error = false;
				this.router.navigate(['./referrer/receiver']);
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
  
  // Cooking facility checkbox function
  get cookingFacilityArray() {
    return <FormArray>this.editReceiverForm.get('cooking_facility');
  }

  get babyItemArray() {
    return <FormArray>this.editReceiverForm.get('baby_item');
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
			const cookingOtherNameControl = this.editReceiverForm.get('other_cooking_name');
			cookingOtherNameControl.clearValidators();
			cookingOtherNameControl.setValidators(this.getOtherCookingValidator());
			cookingOtherNameControl.updateValueAndValidity();

			if( e.target.value != 'other' ){
				this.cookingFacilitiesData[5].checked = false;

			}
			
			if( e.target.value == 'all' ){
				// if(this.cookingFacilitiesData[j].value == 'other'){

					this.cookingFacilitiesData[5].checked = false;
				// }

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
				// this.cookingFaciltyOther = e.target.value;
				if(e.target.value == 'other'){
					checkArray.clear();
					this.cookingFacilitiesData[3].checked = false;

					if(this.cookingFacilitiesData[j].value == 'other'){
						this.cookingFacilitiesData[j].checked = true;
						checkArray.push(new FormControl(this.cookingFacilitiesData[j].value));
					}else{
						this.cookingFacilitiesData[j].checked = false;
					}
  
					// getOtherCookingValidator
				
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
  
  onCheckboxChecked(e, name, checkData) {
    const checkArray: FormArray = <FormArray>this.editReceiverForm.get(name);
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
  public selectedValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.value});
  }
  public selectedWardValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.data[0].text});
  }

	public isReferrerNumber(e){
		if (e.target.checked && this.referrer_num !== '') {
			this.editReceiverForm.patchValue({'phone' : this.referrer_num});
		}else {
			this.editReceiverForm.patchValue({'phone' : this.editReceiverForm.value.phone});
		}
	}
 
}