import { Component, OnInit, Renderer2, ElementRef } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ReceiversService } from '../../../admin/receivers/receivers.service';
import { Select2OptionData } from 'ng2-select2';
import { ReportsService } from '../../../admin/reports/reports.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { DeliveryScheduleService } from '../../../admin/delivery-schedule/delivery-schedule.service';
import { ExportToCsv } from 'export-to-csv';
import { ukTelephoneValidator, ukPostcodeValidator } from '../../../shared/custom-validators';

declare function _notificaiton(status, message): any;
declare function formatDate(date, format): any;
declare function table_responsive(): any;
declare function remove_receiver_fields(fields): any;
declare var $;

@Component({
  selector: 'app-list-receiver',
  templateUrl: './list-receiver.component.html',
  styleUrls: ['./list-receiver.component.css']
})
export class ListReceiverComponent implements OnInit {
  title = 'All Receivers';
  receivers: any = [];
  receiverSchedules: any;
  public startValue: string = '';
  max_referral_service_limit:any = "";
  sumTotalParcel:number = 0;
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  NewReferralForm: FormGroup;
  searchTerm: string;
  response: any;
  record_detail: any = [];
  today:any = formatDate(new Date(), 'ymd');
  referrer_num:any = "";
  wardslist: Array<Select2OptionData>;
  startValueWard:any = '';

  cookingFaciltyOther:any="";
  cookingFaciltyOtherName:any ="";
  CookingmyArray:any = "";
  cookingField:any = "";

  petInformation:any="";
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
  referralReasonsData: Array<any> = [
	// { name: "Benefit Changes", value: "Benefit Changes", checked: false },
	// { name: "Benefit Delays", value: "Benefit Delays", checked: false },
	// { name: "Low Income", value: "Low Income", checked: false },
	// { name: "Refused short term benefit advance", value: "Refused short term benefit advance", checked: false },
	// { name: "Delayed Wages", value: "Delayed Wages", checked: false },
	// { name: "Debt", value: "Debt", checked: false },
	// { name: "Domestic Abuse", value: "Domestic Abuse", checked: false },
	// { name: "Homeless", value: "Homeless", checked: false },
	// { name: "No recourse to public funds", value: "No recourse to public funds", checked: false },
	// { name: "Sickness / Ill Health", value: "Sickness / Ill Health", checked: false },
	// { name: "Child holiday meals", value: "Child holiday meals", checked: false },
	// { name: "COVID Self Isolation", value: "COVID Self Isolation", checked: false }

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

  dietItemsData: Array<any> = [
	{ name: "Vegetarian", value: "vegetarian", checked: false },
	{ name: "None", value: "none", checked: false },
	{ name: "Halal", value: "halal", checked: false },
	{ name: "Diabetic", value: "diabetic", checked: false },
	{ name: "Gluten Free", value: "gluten free", checked: false },
	{ name: "Other", value: "other", checked: false },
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
  babyItem:Array<any> = [
	{name: "Formula",value: "formula", checked:false},
	{name: "Nappies",value: "napies",checked:false}
  ];
  constructor( private titleService: Title, private route: ActivatedRoute, private router: Router, private receiversService:ReceiversService, private formBuilder:FormBuilder, private authService:AuthenticationService, private deliveryScheduleService:DeliveryScheduleService, private reportsService:ReportsService, private renderer: Renderer2, private el: ElementRef ) { }
	
  ngOnInit() {
	  $('#loader').show();
	  this.max_referral_service_limit = this.authService.getWebSetting('max_referral_service_limit')?this.authService.getWebSetting('max_referral_service_limit'):4;	
	  this.title = this.authService.generatePageTitle( this.title );	
	  this.titleService.setTitle(this.title);
      this.referrer_num = this.authService.getUserPhone();
	  this.receiversService.listWards().subscribe(
		data => {
		  this.wardslist = data;
		}
  	);
	  let page = this.route.snapshot.params['page'];
	  if( typeof page !== "undefined" ) this.page = page;
	  this.listAllReceiver();
	  this.validateNewReferralForm();
	  this.removeFields(this.NewReferralForm);	
  }
  
 setPage(event:any){
    this.page = this.current_page = event.page;
	this.listAllReceiver();
  }
	
	
  listAllReceiver(page = ''){
	$('#loader').show();
	if(page!== ''){
		this.page = 0;
	}  
    this.receiversService.listReceiver(this.searchTerm, this.page)
      .subscribe((result) => {
			this.response = result;
			this.receivers = this.response.data;
			this.total_item = this.response.total;
			this.item_per_page = this.response.per_page;
			// this.current_page = this.response.current_page;
			// this.receivers.total_parcel.forEach(element => {

			// 	console.log("TotalParcel: "+element.total_schedule_count);
				
			// });
			for(let i=0; i<this.receivers.length; i++){
				this.sumTotalParcel = 0;
				let total_parcel_recived_cancled = 0;
				let subtract_value = 0;
				for(let j=0; j<this.receivers[i].total_parcel.length; j++){
					this.sumTotalParcel +=this.receivers[i].total_parcel[j].total_schedule_count;
					//console.log(this.receivers[i].total_parcel[j]); //use i instead of 0
				}
				// console.log(this.receivers[i].total_parcel_received_count);
				total_parcel_recived_cancled = this.receivers[i].total_parcel_received_count + this.receivers[i].total_parcel_cancled_count;
				console.log("sum:"+total_parcel_recived_cancled);
				//max_parcel_recevied
				if(this.receivers[i].max_parcel_recevied > 2){

					subtract_value = this.sumTotalParcel - total_parcel_recived_cancled;
			    	console.log("subrtract:"+subtract_value);

					if(subtract_value == 1){

						this.receivers[i].total_parcel = "Next parcel is the last parcel";
					}else{
						this.receivers[i].total_parcel = "";
					}
				}else{
					this.receivers[i].total_parcel = "";


				}
		}
			// console.log("TESTING"+  JSON.stringify(this.receivers[0].total_parcel[0]));
			table_responsive();
			$('#loader').hide();
		},() => {
			$('#loader').hide();
		});	
  }

	editReceiver(id: number){
		$('#loader').show();  
		this.router.navigate(['./referrer/receiver/edit', id]);
	}
  
	allDonationParcels(receiverid){
		this.router.navigate(['./admin/donation-parcels'], { queryParams: { receiver: receiverid } });
	} 
  
	deleteReceiver(id: number){
		if( window.confirm('Are you sure you want to delete this receiver?') ){
			this.receiversService.deleteReceiver(id).subscribe(
				result => {
					if( result.success ){
							_notificaiton("success", result.message)
							this.listAllReceiver();
					}else{
							_notificaiton("error", result.message)
					}
				}
			);
		}
  }
	deleteReferral(id: number){
		if( window.confirm('Are you sure you want to delete this referral?') ){
			$('#loader').show(); 
			this.receiversService.deleteReferral(id).subscribe(
				result => {
					if( result.success ){
						this.listAllReceiver();
						_notificaiton("success", result.message);							
						this.receiversService.editReceiver(this.record_detail.id).subscribe(
							result => {
								this.record_detail = result;
							}
						);
					}else{
						_notificaiton("error", result.message)
					}
					$('#loader').hide(); 
				}
			);
		}
  }
  public selectedValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.value});
  }
    exportReceiver(){
		$('#loader').show();
		const formData = new FormData();
		this.reportsService.exportModuleData(formData, 'receiver')
		  .subscribe((response:any)=>{
			  const options = { 
				filename: 'Receiver Report',
				showLabels: true,
				useKeysAsHeaders: false,
				headers: response.columns
			  };
			//   console.log("ResponseData: "+ response.data);
			  const csvExporter = new ExportToCsv(options);
			  csvExporter.generateCsv(response.data);
			  $('#loader').hide();
		   });
	}
	get fbc() { return this.NewReferralForm.controls; }
	validateNewReferralForm():void{
	  this.NewReferralForm = this.formBuilder.group({
		title: ['', [Validators.required]],
		 gender: ['', [Validators.required]],
		first_name: ['', [Validators.required]],
		last_name: ['', [Validators.required]],
		 is_employed: ['0', [Validators.required]],
		email: ['', [Validators.email]], 
		phone: ['', [Validators.required]],
		is_referrer_number: [''],
		line1: ['', [Validators.required]],
		line2: ['', [Validators.required]], 
		city: ['', [Validators.required]],
		postcode: ['', [Validators.required, ukPostcodeValidator]],  
		cooking_facility: this.formBuilder.array([], [Validators.required]),
		other_cooking_name:[''],
		diet_items: this.formBuilder.array([]),
		toiletries: this.formBuilder.array([]),
		allergies : [''],
		notesforcompany : [''],
		deliver_friday:true,
		parcel_devliver_Instructions:[''],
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
		baby_item:[''],
		baby_formula_name:[''],
		baby_napies_size:[''],
		pet: ['other', [Validators.required]],
		cat:[''],
		dog:[''],
		ethnicity: ['', [Validators.required]],
		spoken_languages: [''],
		 referrer_id: ['', [Validators.required]],
		 receiver_id: ['', [Validators.required]],
		 service_time: ['', [Validators.required, Validators.pattern("^[0-9]*$"), Validators.max(this.max_referral_service_limit)]],
		 service_start_time: ['', [Validators.required]],
		 referral_reason: this.formBuilder.array([], [Validators.required]),
	  });

	  this.NewReferralForm.get('male_adult_17_24').disable();
	  this.NewReferralForm.get('female_adult_17_24').disable();
	  this.NewReferralForm.get('male_adult_25_64').disable();
	  this.NewReferralForm.get('female_adult_25_64').disable();
	  this.NewReferralForm.get('male_adult_65').disable();
	  this.NewReferralForm.get('female_adult_65').disable();


	  this.NewReferralForm.get('male_child_0_4').disable();
	  this.NewReferralForm.get('female_child_0_4').disable();
	  this.NewReferralForm.get('male_child_5_11').disable();
	  this.NewReferralForm.get('female_child_5_11').disable();
	  this.NewReferralForm.get('male_child_12_16').disable();
	  this.NewReferralForm.get('female_child_12_16').disable();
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
		this.NewReferralForm.get('male_adult_17_24').enable();
		this.NewReferralForm.get('female_adult_17_24').enable();
	
	
	 }else{
		 this.button_add_male_adult_17_24 = true;
		 this.button_add_female_adult_17_24 = true;
		 this.button_minus_male_adult_17_24 = true;
		 this.button_minus_female_adult_17_24 = true;
	  //    this.input_male_adult_17_24 = true;
		 this.NewReferralForm.get('male_adult_17_24').disable();
		 this.NewReferralForm.get('female_adult_17_24').disable();
	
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
		this.NewReferralForm.get('male_adult_25_64').enable();
		this.NewReferralForm.get('female_adult_25_64').enable();
	
	
	 }else{
		 this.button_add_male_adult_25_64 = true;
		 this.button_add_female_adult_25_64 = true;
		 this.button_minus_male_adult_25_64 = true;
		 this.button_minus_female_adult_25_64 = true;
	  //    this.input_male_adult_17_24 = true;
		 this.NewReferralForm.get('male_adult_25_64').disable();
		 this.NewReferralForm.get('female_adult_25_64').disable();
	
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
		this.NewReferralForm.get('male_adult_65').enable();
		this.NewReferralForm.get('female_adult_65').enable();
	
	
	 }else{
		 this.button_add_male_adult_65 = true;
		 this.button_add_female_adult_65 = true;
		 this.button_minus_male_adult_65 = true;
		 this.button_minus_female_adult_65 = true;
	  //    this.input_male_adult_17_24 = true;
		 this.NewReferralForm.get('male_adult_65').disable();
		 this.NewReferralForm.get('female_adult_65').disable();
	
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
		this.NewReferralForm.get('male_child_0_4').enable();
		this.NewReferralForm.get('female_child_0_4').enable();
	
	
	 }else{
		 this.button_add_male_child_0_4 = true;
		 this.button_add_female_child_0_4 = true;
		 this.button_minus_male_child_0_4 = true;
		 this.button_minus_female_child_0_4 = true;
	  //    this.input_male_adult_17_24 = true;
		 this.NewReferralForm.get('male_child_0_4').disable();
		 this.NewReferralForm.get('female_child_0_4').disable();
	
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
		this.NewReferralForm.get('male_child_5_11').enable();
		this.NewReferralForm.get('female_child_5_11').enable();
	
	
	 }else{
		 this.button_add_male_child_5_11 = true;
		 this.button_add_female_child_5_11 = true;
		 this.button_minus_male_child_5_11 = true;
		 this.button_minus_female_child_5_11 = true;
	  //    this.input_male_adult_17_24 = true;
		 this.NewReferralForm.get('male_child_5_11').disable();
		 this.NewReferralForm.get('female_child_5_11').disable();
	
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
		this.NewReferralForm.get('male_child_12_16').enable();
		this.NewReferralForm.get('female_child_12_16').enable();
	
	
	 }else{
		 this.button_add_male_child_12_16 = true;
		 this.button_add_female_child_12_16 = true;
		 this.button_minus_male_child_12_16 = true;
		 this.button_minus_female_child_12_16 = true;
	  //    this.input_male_adult_17_24 = true;
		 this.NewReferralForm.get('male_child_12_16').disable();
		 this.NewReferralForm.get('female_child_12_16').disable();
	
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
	viewRecord(id: number){
		$('#loader').show();
		this.record_detail = [];
		this.receiversService.editReceiver(id).subscribe(
			result => {
				this.record_detail = result;
				$("#ViewDetailModal").modal('show');
				var receiver_removed_fields = this.authService.getWebSetting('receiver_removed_fields');
				setTimeout(function(){
					 remove_receiver_fields(receiver_removed_fields);
					$('#loader').hide(); 
				}, 100);
			}
		);
	} 
	viewHistory(id: number){
		$('#loader').show();
		this.record_detail = [];
		this.receiversService.editReceiver(id).subscribe(
			result => {
				this.record_detail = result;
				$("#ReferralHistoryModal").modal('show');
				$('#loader').hide(); 
			}
		);
	}   
   
	addNewReferral(id: number){
		$('#loader').show();
		this.record_detail = [];
		this.NewReferralForm.reset();
		
		this.NewReferralForm = this.formBuilder.group({
		title: ['', [Validators.required]],
		gender: ['', [Validators.required]],
		first_name: ['', [Validators.required]],
		last_name: ['', [Validators.required]],
		is_employed: ['0', [Validators.required]],
		phone: ['', [Validators.required]],
		is_referrer_number: [''],
		line1: ['', [Validators.required]],
		line2: ['', [Validators.required]], 
		email: ['', [Validators.email]], 
		city: ['', [Validators.required]], 
		
		postcode: ['', [Validators.required, ukPostcodeValidator]], 
		cooking_facility: this.formBuilder.array([], [Validators.required]),
		other_cooking_name:[''],
		diet_items: this.formBuilder.array([]),
		toiletries: this.formBuilder.array([]),
		allergies : [''],
		notesforcompany : [''],
		deliver_friday:true,
		parcel_devliver_Instructions:[''],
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
		baby_item:[''],
		baby_formula_name:[''],
		baby_napies_size:[''],
		pet: ['other', [Validators.required]],
		cat:[''],
		dog:[''],
		ethnicity: ['', [Validators.required]],
		spoken_languages: [''],
		 referrer_id: ['', [Validators.required]],
		 receiver_id: ['', [Validators.required]],
		 service_time: ['', [Validators.required, Validators.pattern("^[0-9]*$"), Validators.max(this.max_referral_service_limit)]],
		 service_start_time: ['', [Validators.required]],
		 referral_reason: this.formBuilder.array([], [Validators.required]),
		});
		this.receiversService.editReceiver(id).subscribe(
			result => {
				this.record_detail = result;
				this.CookingmyArray =	this.record_detail.cooking_facility.split(',');
				// console.log(this.CookingmyArray);
				this.CookingmyArray.forEach(element => {
					
				console.log("Element: "+ element);
				  if(element == 'microwave' || element=="oven" || element=="hob" || element == "kettle" ){
		
					 this.record_detail.cooking_facility_name = '';
		
				  }else{
					this.record_detail.cooking_facility_name = this.record_detail.cooking_facility;
					
					const cookingOtherNameControl = this.NewReferralForm.get('other_cooking_name');
					cookingOtherNameControl.clearValidators();
					cookingOtherNameControl.setValidators(this.getOtherCookingValidator());
					cookingOtherNameControl.updateValueAndValidity();
		
				  }
				});
		
				this.NewReferralForm.patchValue({
					title:this.record_detail.person.title,
					first_name:this.record_detail.person.first_name,
					last_name:this.record_detail.person.last_name,
					email:this.record_detail.person.email,
					phone: this.record_detail.person.phone,
					is_referrer_number: this.record_detail.person.is_referrer_number,
					line1: this.record_detail.person.line1,
			        line2: this.record_detail.person.line2,
					city: this.record_detail.person.city,
					postcode: this.record_detail.person.postcode,
					gender: this.record_detail.gender,
					other_cooking_name:this.record_detail.cooking_facility_name,
					allergies: this.record_detail.allergies,
					notesforcompany: this.record_detail.notesforcompany,
					parcel_devliver_Instructions:this.record_detail.parcel_devliver_Instructions,
					deliver_friday:this.record_detail.deliver_friday,
					receiver_id: this.record_detail.id,
					adult_17_24: this.record_detail.adult_17_24,
					male_adult_17_24: this.record_detail.male_adult_17_24,
					female_adult_17_24: this.record_detail.female_adult_17_24,
					adult_25_64: this.record_detail.adult_25_64, 
					male_adult_25_64: this.record_detail.male_adult_25_64, 
					female_adult_25_64: this.record_detail.female_adult_25_64, 
					adult_65: this.record_detail.adult_65, 
					male_adult_65: this.record_detail.male_adult_65, 
					female_adult_65: this.record_detail.female_adult_65, 
					child_0_4: this.record_detail.child_0_4, 
					male_child_0_4: this.record_detail.male_child_0_4, 
					female_child_0_4: this.record_detail.female_child_0_4, 
					child_5_11: this.record_detail.child_5_11, 
					male_child_5_11: this.record_detail.male_child_5_11, 
					female_child_5_11: this.record_detail.female_child_5_11, 
					child_12_16: this.record_detail.child_12_16,
					male_child_12_16: this.record_detail.male_child_12_16,
					female_child_12_16: this.record_detail.female_child_12_16,
					ethnicity: this.record_detail.ethnicity,
					spoken_languages: this.record_detail.spoken_languages,
					referrer_id: this.record_detail.referrers[0].pivot.referrer_id,
					service_time: this.record_detail.referrers[0].pivot.service_time,
					service_start_time: '',
					is_employed: this.record_detail.is_employed,

					baby_formula_name:this.record_detail.formula_name,
					baby_napies_size:this.record_detail.napies_size,
				
					pet:this.record_detail.pet_name,
					dog:this.record_detail.dog,
					cat:this.record_detail.cat,
					other_pet:this.record_detail.pet_number,
					other_pet_name:this.record_detail.pet_name,
				});
				if(this.record_detail.referrers[0].pivot.service_end_time > this.today){
					this.record_detail.referrers[0].pivot.service_end_time = new Date(this.record_detail.referrers[0].pivot.service_end_time);
				}else {
					this.record_detail.referrers[0].pivot.service_end_time = new Date();
				}
				if(this.record_detail.referrers[0].pivot.referral_reason !== '' && this.record_detail.referrers[0].pivot.referral_reason !== null){
					this.NewReferralForm.setControl('referral_reason', this.setExistingCheckbox( this.record_detail.referrers[0].pivot.referral_reason, this.referralReasonsData, 'referral_reason' ));
				}
				$("#addNewReferralModal").modal('show');
				$('#loader').hide(); 

				let wardtext = this.record_detail.person.line2;
				this.wardslist.forEach(item =>  {
					if(item.text == wardtext){
						this.startValueWard = item.id;	
					}
				});
				this.CookingmyArray = this.record_detail.cooking_facility.split(',');
				// console.log(this.CookingmyArray);
				this.CookingmyArray.forEach(element => {
					
				console.log("Element: "+ element);
				  if(element == 'microwave' || element=="oven" || element=="hob" || element == "kettle" ){
		
					this.cookingField = this.record_detail.cooking_facility;
					// this.cookingFaciltyOther = '';
		
				  }else{
					this.cookingField =  'other';
					this.cookingFaciltyOther = 'other'
				  }
		
				});
				if(this.record_detail.formula_name != '' && this.record_detail.formula_name != 'null' && this.record_detail.formula_name != null){
					this.babyItem[0].checked = true;
					this.baby_item_value_formula = 'formula';
					console.log('formula');
		
				}
		
				if(this.record_detail.napies_size != '' && this.record_detail.napies_size != 'null' && this.record_detail.napies_size != null){
					this.babyItem[1].checked = true;
					this.baby_item_value_nappies = 'napies';
					console.log('nappies');

		
				}
		
		
				this.babyitenArray = this.record_detail.baby_item;
				console.log("babyItem:"+ this.babyitenArray);
				this.val_adult_17_24 = this.record_detail.adult_17_24;	
				this.male_val_adult_17_24 =this.record_detail.male_adult_17_24;
				this.val_adult_25_64 = this.record_detail.adult_25_64;
				this.male_val_adult_25_64 = this.record_detail.male_adult_25_64;
				this.val_adult_65 = this.record_detail.adult_65;
				this.male_val_adult_65 = this.record_detail.male_adult_65;

			
				this.female_val_adult_17_24 =this.record_detail.female_adult_17_24;
				this.female_val_adult_25_64 = this.record_detail.female_adult_25_64;
				this.female_val_adult_65 = this.record_detail.female_adult_65;

				this.val_child_0_4 = this.record_detail.child_0_4;
				this.male_val_child_0_4 = this.record_detail.male_child_0_4;
				this.val_child_5_11 = this.record_detail.child_5_11;
				this.male_val_child_5_11 = this.record_detail.male_child_5_11;
				this.val_child_12_16 = this.record_detail.child_12_16;
				this.male_val_child_12_16 = this.record_detail.male_child_12_16;

				this.female_val_child_0_4 = this.record_detail.female_child_0_4;
				this.female_val_child_5_11 = this.record_detail.female_child_5_11;
				this.female_val_child_12_16 = this.record_detail.female_child_12_16;

				this.NewReferralForm.get("ethnicity").setValidators([]);
				this.NewReferralForm.get("cooking_facility").setValidators([]);
				this.NewReferralForm.get("gender").setValidators([]);
				this.NewReferralForm.setControl('baby_item', this.setExistingBayItem(2));
				this.NewReferralForm.setControl('cooking_facility', this.setExistingCookingFacilities(this.cookingField ));
				this.NewReferralForm.setControl('diet_items', this.setExistingCheckbox( this.record_detail.diet_items, this.dietItemsData, 'diet_items' ));
				this.NewReferralForm.setControl('toiletries', this.setExistingCheckbox( this.record_detail.toiletries, this.toiletriesData, 'toiletries' ));
			
			
			

				this.NewReferralForm.get("cooking_facility").setValidators([]);
				this.NewReferralForm.get("gender").setValidators([]);
				this.NewReferralForm.get("email").setValidators([]);
				this.NewReferralForm.get("title").setValidators([]);
				this.NewReferralForm.get("first_name").setValidators([]);
				this.NewReferralForm.get("last_name").setValidators([]);
				this.NewReferralForm.get("ethnicity").setValidators([]);
				this.NewReferralForm.get("is_employed").setValidators([]);
				// this.NewReferralForm.get("delivery_required").setValidators([]);
				this.removeFields(this.NewReferralForm);
			}
			
			);
			
			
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
	
	firdayConfirm(event){

		if(event.target.checked){
			console.log('confirmReferralInformation: '+ event.target.checked);
	
			const firdayConfirm = this.NewReferralForm.get('deliver_friday');
			firdayConfirm.clearValidators();
			firdayConfirm.setValidators(null);
			firdayConfirm.updateValueAndValidity();
		}else{
	
			const firdayConfirm = this.NewReferralForm.get('deliver_friday');
			firdayConfirm.clearValidators();
			firdayConfirm.setValidators([Validators.requiredTrue]);
			firdayConfirm.updateValueAndValidity();
		}
	  }

	listReceiverSchedule(receiver_referrer_id){
		$("#loader").show();
		if(receiver_referrer_id !== ""){
			this.deliveryScheduleService.getReceiverScheduleDate(receiver_referrer_id).subscribe(
			  data => {
				//console.log( data );
				this.receiverSchedules = data;
				$("#listScheduleModal").modal('show');
				$("#loader").hide();
			  }
			);
		}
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
   
	babyItemValue(event){

		// this.baby_item_value = 
		// this.baby_item_value = event.target.value;
		console.log("baby_item: "+event.target.checked);
	
		if(event.target.value == 'formula'){
	
			// this.babyItem[1].checked = false;
			this.babyItem[0].checked = true;
			if(event.target.checked){
				this.baby_item_value_formula = 'formula';
				const formulaControl = this.NewReferralForm.get('baby_formula_name');
				formulaControl.clearValidators();
				formulaControl.setValidators([Validators.required]);
				formulaControl.updateValueAndValidity();
	
			}else{
	
				this.baby_item_value_formula = 'none';
				const formulaControl = this.NewReferralForm.get('baby_formula_name');
				formulaControl.clearValidators();
				formulaControl.setValidators(null);
				formulaControl.updateValueAndValidity();
			}
	
	
	
			
		}
		if(event.target.value == 'napies'){
	
			this.babyItem[1].checked = true;
			if(event.target.checked){
				this.baby_item_value_nappies = 'napies';
				const napiesControl = this.NewReferralForm.get('baby_napies_size');
				napiesControl.clearValidators();
				napiesControl.setValidators([Validators.required]);
				napiesControl.updateValueAndValidity();
			}else{
	
				this.baby_item_value_nappies = 'none';
				const napiesControl = this.NewReferralForm.get('baby_napies_size');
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

	   getReceiverPlanTitle(receiver: any): string {
	  if (receiver.receiverplan[0]) {
		  let word = receiver.receiverplan[0].title;
				  return word[0].toUpperCase() + word.substr(1).toLowerCase();
		//return  receiver.receiverplan[0].title;
	  }else{

		return 'No Plan';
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
		const petControl = this.NewReferralForm.get('other_pet_name');
		petControl.clearValidators();
		petControl.setValidators(this.getPetValidator());
		petControl.updateValueAndValidity();
	  }
	
	  getPetValidator(){
		return this.petInformation === 'other' ? [Validators.required] : null;
	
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

	get cookingFacilityArray() {
		return <FormArray>this.NewReferralForm.get('cooking_facility');
	  }
	
	  get babyItemArray() {
		return <FormArray>this.NewReferralForm.get('baby_item');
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
				const cookingOtherNameControl = this.NewReferralForm.get('other_cooking_name');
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

  onCheckboxChecked(e, name) {
	const checkArray: FormArray = <FormArray>this.NewReferralForm.get(name);
	if (e.target.checked) {
	  checkArray.push(new FormControl(e.target.value));
	} else {
	  let i: number = 0;
	  checkArray.controls.forEach((item: FormControl) => {
		if (item.value == e.target.value) {
		  checkArray.removeAt(i);
		  return;
		}
		i++;
	  });
	}
  }
  onCheckboxCheckeds(e, name, checkData) {
    const checkArray: FormArray = <FormArray>this.NewReferralForm.get(name);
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
  setExistingCheckbox( Arr: any, dataArray, name): FormArray {
	 const checkArray: FormArray = <FormArray>this.NewReferralForm.get(name);
	 var selectedArr = Arr.split(',');
	 dataArray.map(function (data, index) {
		if( selectedArr.indexOf(data.value) >= 0 ){
			data.checked = true;
			checkArray.push(new FormControl(data.value));
		}
	 });	 
	 return checkArray;
  } 
	NewReferralSubmit(){
		if (this.NewReferralForm.invalid) { return; }
		$('#loader').show();
		var values = this.NewReferralForm.value;
		values.service_start_time = formatDate(values.service_start_time, 'ymd');
		const formData = new FormData();
		Object.entries(values).forEach(
		  ([key, value]: any[]) => {
			formData.set(key, value);
		  }
		);
		this.receiversService.addReferrer(formData).subscribe(
		  	res => {
			  if( res.success ){
				  _notificaiton("success", res.message);
				  this.listAllReceiver();
			  	  $('#loader').hide();
				$("#addNewReferralModal").modal('hide');	
			  }else{
				  _notificaiton("error", res.message);
				  $('#loader').hide();
			  }
		  },
		  err => {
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
	

	  public selectedWardValue(e:any, name:any, form:any): void {
		form.patchValue({[name] : e.data[0].text});
	  }
	
		public isReferrerNumber(e){
			if (e.target.checked && this.referrer_num !== '') {
				this.NewReferralForm.patchValue({'phone' : this.referrer_num});
			}else {
				this.NewReferralForm.patchValue({'phone' : this.NewReferralForm.value.phone});
			}
		}
	
}