import { Component, OnInit } from '@angular/core';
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
	title = 'Add Receiver';
	addReceiverForm: FormGroup;
	error: boolean = false;
	error_message: string = "";
	max_referral_service_limit: any = "";
	max_parcel_recevied_m: any = "";
	deliveryRequired: number;
	locationsAvailable: boolean = false;
	deliveryType: any = "";
	is_receiver_company: boolean = false;
	response: any = [];
	referrer_detail: any = [];
	wardslist: Array<Select2OptionData>;
	startValueWard: any = '';
	//   locationsList: Array<Select2OptionData>;
	locationsList: Array<Select2OptionData> = [];
	default_referral_service_limit: any;
	startValueLocation: any = '';
	selectedLocation: any = '';
	today: any = new Date();
	public startValueIndividualReceiver: any = [];
	individual_receivers: Array<Select2OptionData>;
	cookingFacilitiesData: Array<any> = [
		{ name: "Microwave", value: "microwave", checked: false },
		{ name: "Oven", value: "oven", checked: false },
		{ name: "Hob", value: "hob", checked: false },
		{ name: "Kettle", value: "kettle" },
		{ name: "None", value: "none", checked: true }
	];
	//   deliveryRequired: number = 0;

	dietItemsData: Array<any> = [
		{ name: "Vegetarian", value: "vegetarian", checked: false },
		{ name: "Halal", value: "halal", checked: false },
		{ name: "None", value: "none", checked: true }
	];
	toiletriesData: Array<any> = [
		{ name: "Shower Gel", value: "Shower Gel", checked: false },
		{ name: "Toothpaste", value: "Toothpaste", checked: false },
		{ name: "Bleach", value: "Bleach", checked: false },
		{ name: "Anti Bacterial", value: "Anti Bacterial", checked: false },
	];
	EthnicityData: Array<any> = [
		'British', 'English', 'Northern Irish', 'Scottish Welsh', 'Irish', 'Irish Traveller or Gypsy', 'European', 'Another white background', 'Bangladesh', 'Chinese', 'Indian', 'Pakistani', 'Another Asian background', 'African', 'Caribbean', 'Another Black Background', 'Asian and White', 'Black African and white', 'Another mixed background', 'Another ethnic background', 'Prefer not to say'];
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

	constructor(private route: ActivatedRoute, private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder: FormBuilder, private receiversService: ReceiversService, private referrersService: ReferrersService) { }

	ngOnInit() {
		$('#loader').show();
		this.default_referral_service_limit = this.authService.getWebSetting('default_referral_service_limit') ? this.authService.getWebSetting('default_referral_service_limit') : 4;
		this.max_referral_service_limit = this.authService.getWebSetting('max_referral_service_limit') ? this.authService.getWebSetting('max_referral_service_limit') : 4;
		this.max_parcel_recevied_m = this.authService.getWebSetting('max_parcel_recevied') ? this.authService.getWebSetting('max_parcel_recevied') : 4;
		this.deliveryType = this.authService.getWebSetting('deliveryType') ? this.authService.getWebSetting('deliveryType') : "delivery&collection";
		this.deliveryRequired = this.deliveryType === "delivery" ? 1 : 0;

		// debugger;
		this.title = this.authService.generatePageTitle(this.title);
		this.titleService.setTitle(this.title);
		this.validateAddReceiverForm();
		let id = this.route.snapshot.params['id'];
		this.is_receiver_company = this.route.snapshot.queryParams['company'];
		if (this.is_receiver_company) {
			$('.individual-block').hide();
			$('.company-block').show();
			this.addReceiverForm.get("is_employed").clearValidators();
			this.addReceiverForm.get("is_employed").updateValueAndValidity();
		} else {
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

		if (id != "") {
			this.referrersService.editReferrer(id).subscribe(
				data => {
					this.referrer_detail = data;
					this.addReceiverForm.get("service_time").setValidators([Validators.required, Validators.pattern("^[0-9]*$")]);
					this.addReceiverForm.get("max_parcel_recevied").setValidators([Validators.required, Validators.pattern("^[0-9]*$")]);
					this.addReceiverForm.get("service_start_time").setValidators([Validators.required]);
					this.addReceiverForm.get("referral_reason").setValidators([Validators.required]);
					if (this.is_receiver_company) {
						this.addReceiverForm.get("referral_reason").clearValidators();
						this.addReceiverForm.get("referral_reason").updateValueAndValidity();
					} else {
						this.addReceiverForm.get("referral_reason").setValidators([Validators.required]);
					}
					$('#loader').hide();
				}
			);
		} else {
			$('#loader').hide();
		}
		$('[data-toggle="tooltip"]').tooltip();

		this.addReceiverForm.get('location').setValidators(this.getLocationValidator());
		this.addReceiverForm.get('location').updateValueAndValidity();
	}
	getLocationValidator() {
		return this.deliveryRequired === 0 ? [Validators.required] : null;
	}
	updateDeliveryRequired(value: number) {
		this.deliveryRequired = value;
		const locationControl = this.addReceiverForm.get('location');
		locationControl.clearValidators();
		locationControl.setValidators(this.getLocationValidator());
		locationControl.updateValueAndValidity();
	}

	get fbc() { return this.addReceiverForm.controls; }

	validateAddReceiverForm(): void {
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
			adult_17_24: [''],
			adult_25_64: [''],
			adult_65: [''],
			child_0_4: [''],
			child_5_11: [''],
			child_12_16: [''],
			ethnicity: ['', [Validators.required]],
			individual_receivers: [''],
			is_referrer_number: [''],
			cooking_facility: this.formBuilder.array(['none'], [Validators.required]),
			diet_items: this.formBuilder.array(['none']),
			toiletries: this.formBuilder.array([]),
			allergies: [''],
			notes: [''],
			spoken_languages: [''],
			delivery_required: ['0', [Validators.required]],
			//service_time: [this.max_referral_service_limit],
			service_time: [this.default_referral_service_limit],
			max_parcel_recevied: [this.max_parcel_recevied_m],
			service_start_time: [new Date()],
			referral_reason: this.formBuilder.array([]),
		});


		this.removeFields(this.addReceiverForm);
	}
	changeIndividualReceiver(event) {
		this.addReceiverForm.value.individual_receivers = event.value;
	}
	removeFields(receiverForm) {
		var receiver_removed_fieldsArray = [];
		var receiver_removed_fields = this.authService.getWebSetting('receiver_removed_fields');
		if (receiver_removed_fields != '') {
			receiver_removed_fieldsArray = receiver_removed_fields.split(',');
			receiver_removed_fieldsArray.forEach(function (item) {
				item = $.trim(item);
				receiverForm.get(item).clearValidators();
				$("select[formControlName='" + item + "']").closest('.form-group').hide();
				$("input[formControlName='" + item + "']").closest('.form-group').hide();
				$("div[formArrayName='" + item + "']").hide();
				$("." + item + "-sec").hide();
			});
		}
	}
	onSubmit(addReceiverForm: Receivers, submit_continue: number) {
		//console.log(this.addReceiverForm.value);
		if (!this.addReceiverForm.valid) { return; }
		$('#loader').show();
		let formData = new FormData();
		Object.entries(this.addReceiverForm.value).forEach(
			([key, value]: any[]) => {

				if (key == 'registration_date') {
					formData.set(key, formatDate(value, 'ymd'));
				} else if (key == 'service_start_time') {
					formData.set(key, formatDate(value, 'ymd'));
				} else {
					formData.set(key, value);
				}

			}
		);

		let referrerid = this.route.snapshot.params['id'];
		if (referrerid) formData.set('referrer_id', referrerid);
		if (this.is_receiver_company) formData.set('receiver_type', '2');
		this.receiversService.addReceiver(formData).subscribe(
			res => {
				//console.log(response);
				if (res.success) {
					this.error = false;
					if (submit_continue == 1 && res.receiver_id) {
						this.router.navigate(['/admin/donation-parcels/add/' + res.receiver_id]);
					} else {
						this.router.navigate(['/admin/receivers']);
					}
					_notificaiton("success", res.message)
				} else {
					this.error = true;
					_notificaiton("error", res.message)
				}
				$('#loader').hide();
			},
			err => {
				this.error = true;
				$('#loader').hide();
				if (err instanceof HttpErrorResponse) {
					if (err.status == 422) {
						_notificaiton("error", err.error);
					} else {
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
			for (var j = 0; j < this.cookingFacilitiesData.length; j++) {
				if (e.target.value == 'none') {
					this.cookingFacilitiesData[j].checked = false;
					if (this.cookingFacilitiesData[j].value == 'none') {
						this.cookingFacilitiesData[j].checked = true;
						checkArray.push(new FormControl(this.cookingFacilitiesData[j].value));
					}
				} else {
					this.cookingFacilitiesData[4].checked = false;
					if (this.cookingFacilitiesData[j].checked == true) {
						checkArray.push(new FormControl(this.cookingFacilitiesData[j].value));
					} else if (this.cookingFacilitiesData[j].value == e.target.value) {
						this.cookingFacilitiesData[j].checked = true;
						checkArray.push(new FormControl(this.cookingFacilitiesData[j].value));
					} else {
						this.cookingFacilitiesData[j].checked = false;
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

			for (var j = 0; j < this.cookingFacilitiesData.length; j++) {
				if (this.cookingFacilitiesData[j].value == e.target.value) {
					this.cookingFacilitiesData[j].checked = false;
				}
			}

		}
	}

	onCheckboxChecked(e, name, checkData) {
		const checkArray: FormArray = <FormArray>this.addReceiverForm.get(name);
		if (e.target.checked) {
			checkArray.clear();
			for (var j = 0; j < checkData.length; j++) {
				if (e.target.value == 'none') {
					checkData[j].checked = false;
					if (checkData[j].value == 'none') {
						checkData[j].checked = true;
						checkArray.push(new FormControl(checkData[j].value));
					}
				} else {
					for (var c = 0; c < checkData.length; c++) {
						if (checkData[c].value == 'none') {
							checkData[c].checked = false;
						}
					}
					if (checkData[j].checked == true) {
						checkArray.push(new FormControl(checkData[j].value));
					} else if (checkData[j].value == e.target.value) {
						checkData[j].checked = true;
						checkArray.push(new FormControl(checkData[j].value));
					} else {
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

			for (var j = 0; j < checkData.length; j++) {
				if (checkData[j].value == e.target.value) {
					checkData[j].checked = false;
				}
			}

		}
	}

	public isReferrerNumber(e) {
		if (e.target.checked && this.referrer_detail && this.referrer_detail.person) {
			this.addReceiverForm.patchValue({ 'phone': this.referrer_detail.person.phone });
		} else {
			this.addReceiverForm.patchValue({ 'phone': '' });
		}
	}

	public selectedValue(e: any, name: any, form: any): void {
		form.patchValue({ [name]: e.value });
	}
	public selectedWardValue(e: any, name: any, form: any): void {
		form.patchValue({ [name]: e.data[0].text });
	}
	public selectedLocationValue(e: any, name: any, form: any): void {
		form.patchValue({ [name]: e.data[0].id });
	}
	//    selectedLocationValue(event: any, name: string, form: FormGroup): void {
	// 	form.patchValue({ [name]: e.data[0].text });
	//   }




}