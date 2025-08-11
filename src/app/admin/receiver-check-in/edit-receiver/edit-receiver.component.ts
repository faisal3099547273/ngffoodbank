import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ReceiversService } from '../receivers.service';
import { ukTelephoneValidator, ukPostcodeValidator } from '../../../shared/custom-validators';
import { Select2OptionData } from 'ng2-select2';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { Receivers } from '../receivers';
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
	addReferrerForm: FormGroup;
	error: boolean = false;
	error_message: string = "";
	max_referral_service_limit: any = "";
	max_parcel_recevied_m: any = "";
	is_receiver_company: boolean = false;
	deliveryRequired: number;
	response: any = [];
	deliveryType: any = "";
	today: any = new Date();
	wardslist: Array<Select2OptionData>;
	startValueWard: any = '';
	referrers: Array<Select2OptionData>;
	companyReferrers: Array<Select2OptionData>;
	public startValueIndividualReceiver: any = [];
	individual_receivers: Array<Select2OptionData>;
	public startValue: string = '';
	public companyStartValue: string = '';
	locationsList: Array<Select2OptionData> = [];

	startValueLocation: any = '';
	selectedLocation: any = '';
	receiver: any;
	referrer_detail: any = [];
	cookingFacilitiesData: Array<any> = [
		{ name: "Microwave", value: "microwave", checked: false },
		{ name: "Oven", value: "oven", checked: false },
		{ name: "Hob", value: "hob", checked: false },
		{ name: "Kettle", value: "kettle", checked: false },
		{ name: "None", value: "none", checked: false }
	];
	dietItemsData: Array<any> = [
		{ name: "Vegetarian", value: "vegetarian", checked: false },
		{ name: "Halal", value: "halal", checked: false },
		{ name: "None", value: "none", checked: false }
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
		{ name: "Other", value: "other", checked: false }
	];
	constructor(private titleService: Title, private route: ActivatedRoute, private router: Router, private authService: AuthenticationService, private formBuilder: FormBuilder, private receiverService: ReceiversService) { }

	ngOnInit() {
		$('#loader').show();
		this.max_referral_service_limit = this.authService.getWebSetting('max_referral_service_limit') ? this.authService.getWebSetting('max_referral_service_limit') : 4;
		this.max_parcel_recevied_m = this.authService.getWebSetting('max_parcel_recevied') ? this.authService.getWebSetting('max_parcel_recevied') : 4;

		this.deliveryType = this.authService.getWebSetting('deliveryType') ? this.authService.getWebSetting('deliveryType') : "delivery&collection";
		this.deliveryRequired = this.deliveryType === "delivery" ? 1 : 0;

		this.title = this.authService.generatePageTitle(this.title);
		this.titleService.setTitle(this.title);
		this.validateReceiverForm();
		this.validateaddReferrerForm();
		this.receiverService.listReferrers().subscribe(
			data => {
				this.referrers = data.referrers;
				this.referrers.unshift({ id: '', text: "---Select Referrer---" });
				this.companyReferrers = data.company_referrers;
				this.companyReferrers.unshift({ id: '', text: "---Select Referrer---" });
			}
		);

		let id = this.route.snapshot.params['id'];
		this.receiverService.listWards().subscribe(
			data => {
				this.wardslist = data;

			}
		);
		this.receiverService.listLocations().subscribe(
			data => {
				// debugger;
				this.locationsList = data;

				this.receiverService.listLocations().subscribe(
					data => {
						this.locationsList = data;
						this.receiverService.editReceiver(id).subscribe(
							data => {
								this.receiver = data;

								this.startValueLocation = data.location_id;
								//   debugger;
								this.editReceiverForm.patchValue(this.receiver);
								$('#loader').hide();
							}
						);
						//this.categories.unshift({id: '', text: "---Select Category---"});
						$('#loader').hide();
					}

				);
			}
		);

		this.receiverService.editReceiver(id).subscribe(
			data => {
				//console.log(data);
				this.receiver = data;
				if (this.receiver.receiver_type != 1) {
					this.is_receiver_company = true;
					this.referrers = this.companyReferrers;
					this.editReceiverForm.get("cooking_facility").clearValidators();
					this.editReceiverForm.get("cooking_facility").updateValueAndValidity();
				}

				this.editReceiverForm.patchValue({
					registration_date: (this.receiver.registration_date !== null) ? new Date(this.receiver.registration_date) : '',
					title: this.receiver.person.title,
					gender: this.receiver.gender,
					first_name: this.receiver.person.first_name,
					last_name: this.receiver.person.last_name,
					email: this.receiver.person.email,
					phone: this.receiver.person.phone,
					line1: this.receiver.person.line1,
					line2: this.receiver.person.line2,
					postcode: this.receiver.person.postcode,
					city: this.receiver.person.city,
					delivery_required: this.receiver.delivery_required,
					startValueLocation: this.receiver.location_id,
					is_referrer_number: this.receiver.person.is_referrer_number,
					ethnicity: this.receiver.ethnicity,
					notes: this.receiver.notes,
					notesforcompany: this.receiver.notesforcompany,
					spoken_languages: this.receiver.spoken_languages,
					individual_receivers: this.receiver.individual_receivers.split(',').map(Number)
				});

				let wardtext = this.receiver.person.line2;
				this.wardslist.forEach(item => {
					if (item.text == wardtext) {
						this.startValueWard = item.id;
					}
				});

				if (this.receiver.receiver_type == 1) {
					this.editReceiverForm.patchValue({
						adult_17_24: this.receiver.adult_17_24,
						adult_25_64: this.receiver.adult_25_64,
						adult_65: this.receiver.adult_65,
						child_0_4: this.receiver.child_0_4,
						max_parcel_recevied: this.receiver.max_parcel_recevied,
						child_5_11: this.receiver.child_5_11,
						child_12_16: this.receiver.child_12_16,
						is_employed: this.receiver.is_employed,
						allergies: this.receiver.allergies,
					});
					this.editReceiverForm.get("is_employed").setValidators([Validators.required]);
					this.editReceiverForm.setControl('cooking_facility', this.setExistingCookingFacilities(this.receiver.cooking_facility));
					this.editReceiverForm.setControl('toiletries', this.setExistingCheckbox(this.receiver.toiletries, this.toiletriesData, 'toiletries'));
					this.editReceiverForm.setControl('diet_items', this.setExistingCheckbox(this.receiver.diet_items, this.dietItemsData, 'diet_items'));
				} else {
					this.editReceiverForm.patchValue({ organisation: this.receiver.organization });
					this.editReceiverForm.get("organisation").setValidators([Validators.required]);
				}
				if (this.receiver.referrers.length > 0 && this.receiver.referrers[0].pivot.status == 1) {
					this.referrer_detail = this.receiver.referrers[0];
				}
				if (this.referrer_detail.id) {
					this.editReceiverForm.patchValue({
						service_time: this.referrer_detail.pivot.service_time,

						service_start_time: (this.referrer_detail.pivot.service_start_time !== null) ? new Date(this.referrer_detail.pivot.service_start_time) : '',
					});
					// debugger; 
					if (!this.is_receiver_company) {
						this.editReceiverForm.setControl('referral_reason', this.setExistingCheckbox(this.referrer_detail.pivot.referral_reason, this.referralReasonsData, 'referral_reason'));
						this.editReceiverForm.get("referral_reason").setValidators([Validators.required]);
					}

					this.editReceiverForm.get("service_time").setValidators([Validators.required, Validators.pattern("^[0-9]*$")]);
					this.editReceiverForm.get("max_parcel_recevied").setValidators([Validators.required, Validators.pattern("^[0-9]*$")]);
					this.editReceiverForm.get("service_start_time").setValidators([Validators.required]);
				}
				this.startValueIndividualReceiver = this.receiver.individual_receivers.split(',').map(Number);
				this.receiverService.listReceivers().subscribe(
					data => {
						this.individual_receivers = data.receiver;
					}
				);
				$('#loader').hide();
			},
			() => {
				$('#loader').hide();
			}
		)
		this.editReceiverForm.get('location').setValidators(this.getLocationValidator());
		this.editReceiverForm.get('location').updateValueAndValidity();


	}
	getLocationValidator() {
		return this.deliveryRequired === 0 ? [Validators.required] : null;
	}
	updateDeliveryRequired(value: number) {
		this.deliveryRequired = value;
		const locationControl = this.editReceiverForm.get('location');
		locationControl.clearValidators();
		locationControl.setValidators(this.getLocationValidator());
		locationControl.updateValueAndValidity();
	}

	setExistingCookingFacilities(cookingFacilityArr: any): FormArray {
		const checkArray: FormArray = this.cookingFacilityArray;
		var selectedCookingFacilityArr = cookingFacilityArr.split(',');
		this.cookingFacilitiesData.map(function (data, index) {
			if (selectedCookingFacilityArr.indexOf(data.value) >= 0) {
				data.checked = true;
				checkArray.push(new FormControl(data.value));
			}
		});

		return checkArray;
	}

	setExistingCheckbox(Arr: string, dataArray, name): FormArray {
		const checkArray: FormArray = <FormArray>this.editReceiverForm.get(name);
		let selectedArr = [];
		if (Arr != null) {
			selectedArr = Arr.split(',');
		}
		dataArray.map(function (data, index) {
			if (selectedArr.indexOf(data.value) >= 0) {
				data.checked = true;
				checkArray.push(new FormControl(data.value));
			}

		});
		return checkArray;
	}


	get fbc() { return this.editReceiverForm.controls; }

	validateReceiverForm(): void {
		this.editReceiverForm = this.formBuilder.group({
			registration_date: [''],
			title: ['Mr'],
			first_name: ['', [Validators.required]],
			gender: ['', [Validators.required]],
			last_name: ['', [Validators.required]],
			is_employed: [''],
			email: ['', [Validators.email]],
			organisation: [''],
			phone: ['', [Validators.required, ukTelephoneValidator]],
			line1: ['', [Validators.required]],
			line2: ['', [Validators.required]],

			postcode: ['', [Validators.required, ukPostcodeValidator]],
			city: ['', [Validators.required]],
			delivery_required: ['', [Validators.required]],
			service_time: [this.max_referral_service_limit],
			max_parcel_recevied: [],
			adult_17_24: [''],
			adult_25_64: [''],
			adult_65: [''],
			child_0_4: [''],
			child_5_11: [''],
			child_12_16: [''],
			location: [''],
			ethnicity: ['', [Validators.required]],
			cooking_facility: this.formBuilder.array([], [Validators.required]),
			diet_items: this.formBuilder.array([]),
			toiletries: this.formBuilder.array([]),
			allergies: [''],
			notes: [''],
			notesforcompany: [''],
			spoken_languages: [''],
			service_start_time: [''],
			is_referrer_number: [''],
			individual_receivers: [''],
			referral_reason: this.formBuilder.array([]),
		});
		this.removeFields(this.editReceiverForm);
	}

	validateaddReferrerForm(): void {
		this.addReferrerForm = this.formBuilder.group({
			referrer_id: ['', [Validators.required]],
			service_time: [this.max_referral_service_limit, [Validators.required, Validators.pattern("^[0-9]*$")]],
			max_parcel_recevied: [this.max_parcel_recevied_m, [Validators.required, Validators.pattern("^[0-9]*$")]],
			service_start_time: ['', [Validators.required]],
			referral_reason: this.formBuilder.array([]),
		});
		this.addReferrerForm.get("referral_reason").setValidators([Validators.required]);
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

	onSubmit(editReceiverForm: Receivers, submit_continue: number) {
		if (this.editReceiverForm.invalid) { return; }
		$('#loader').show();
		let id = this.route.snapshot.params['id'];

		const formData = new FormData();
		Object.entries(this.editReceiverForm.value).forEach(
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

		if (this.referrer_detail.id) {
			formData.set('referrer_id', this.referrer_detail.id);
		}

		this.receiverService.updateReceiver(id, formData).subscribe(
			res => {
				if (res.success) {
					this.error = false;
					if (submit_continue == 1) {
						this.router.navigate(['/admin/donation-parcels/add/' + id]);
					} else {
						this.router.navigate(['/admin/receivers']);
					}
					_notificaiton("success", res.message);
				} else {
					this.error = true;
					_notificaiton("error", res.message);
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
		debugger;
		const enteredValue = event.target.value;
		if (+enteredValue > this.max_referral_service_limit) {
			this.editReceiverForm.get('service_time').setErrors({ maxValue: true });
		} else {
			this.editReceiverForm.get('service_time').setErrors(null);
		}
	}
	addReferrer() {
		if (this.addReferrerForm.invalid) { return; }
		$('#loader').show();
		let id = this.route.snapshot.params['id'];
		const formData = new FormData();

		Object.entries(this.addReferrerForm.value).forEach(
			([key, value]: any[]) => {
				if (key == 'service_start_time') {
					formData.set(key, formatDate(value, 'ymd'));
				} else {
					formData.set(key, value);
				}
			}
		);
		formData.set('receiver_id', id);

		this.receiverService.addReferrer(formData).subscribe(
			res => {
				$('#loader').hide();
				$("#AddReferrerModal").modal('hide');
				_notificaiton("success", 'Referrer changed successfully');
				this.router.navigateByUrl('/', { skipLocationChange: true }).then(() =>
					this.router.navigate(['./admin/receivers/edit/' + id])
				);
			}
		);
	}
	changeIndividualReceiver(event) {
		this.editReceiverForm.value.individual_receivers = event.value;
	}
	// Cooking facility checkbox function
	get cookingFacilityArray() {
		return <FormArray>this.editReceiverForm.get('cooking_facility');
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
		const checkArray: FormArray = <FormArray>this.editReceiverForm.get(name);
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

	/**onCheckboxChecked(e, name) {
	  const checkArray: FormArray = <FormArray>this.editReceiverForm.get(name);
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
	}**/
	newReferrerCheckboxChecked(e, name) {
		const checkArray: FormArray = <FormArray>this.addReferrerForm.get(name);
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

	public isReferrerNumber(e) {
		if (e.target.checked && this.receiver && this.referrer_detail.person) {
			this.editReceiverForm.patchValue({ 'phone': this.referrer_detail.person.phone });
		} else {
			this.editReceiverForm.patchValue({ 'phone': this.receiver.person.phone });
		}
	}

	public selectedValue(e: any, name: any, form: any): void {
		form.patchValue({ [name]: e.value });
	}
	public selectedWardValue(e: any, name: any, form: any): void {
		form.patchValue({ [name]: e.data[0].text });
	}


	public isFieldAllowed(name) {
		var receiver_removed_fields = this.authService.getWebSetting('receiver_removed_fields');
		if (receiver_removed_fields.indexOf(name) != -1) {
			this.editReceiverForm.get(name).clearValidators();
			$("select[formControlName='" + name + "']").closest('.form-group').hide();
			$("input[formControlName='" + name + "']").closest('.form-group').hide();
			$("div[formArrayName='" + name + "']").hide();
			$("." + name + "-sec").hide();
		}
		return true;
	}
	public selectedLocationValue(e: any, name: any, form: any): void {
		form.patchValue({ [name]: e.data[0].id });
	}

}