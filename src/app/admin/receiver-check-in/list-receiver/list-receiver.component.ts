import { Component, OnInit, Renderer2, ElementRef,ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';
// import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ReceiversService } from '../receivers.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Select2OptionData } from 'ng2-select2';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { Receivers } from '../receivers';
import { ukTelephoneValidator, ukPostcodeValidator } from '../../../shared/custom-validators';
import { ReferrersService } from '../../referrers/referrers.service';
import { isInteger } from '@ng-bootstrap/ng-bootstrap/util/util';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare function remove_receiver_fields(fields): any;
declare function formatDate(date, format): any;
declare var $;


@Component({
	selector: 'app-list-receiver',
	templateUrl: './list-receiver.component.html',
	styleUrls: ['./list-receiver.component.css']
})
export class ReceiverCheckin implements OnInit {
	title = 'All Receivers';
	dateForm: FormGroup;
	error: boolean = false;
	error_message: string = "";
	selectedcheckOption: number = 0;
	addReceiverForm: FormGroup;
	CheckinReceiverForm: FormGroup;
	PaymentDetailsForm: FormGroup;
	receivers: any = [];
	referrers: Array<Select2OptionData>;
	receiversData: Array<Select2OptionData>;
	companyReferrers: Array<Select2OptionData>;
	personIDList: Array<Select2OptionData> = [];
	startValuePerson: any = '';
	// public startValue: string = '';
	startValue: any = '';
	public companyStartValue: string = '';
	private page: number = 0;
	private current_page: number;
	private total_item: number;
	private item_per_page: number;
	private from_page: number;
	private to_page: number;
	searchTerm: string;
	response: any;
	record_detail: any = [];
	receiver_schedule: any = [];
	// today: any = formatDate(new Date(), 'ymd');
	showTempTYpe: any = 'standered';
	storeTempTYpeData: any = '';
	today: any = formatDate(new Date(), 'ymd');//new Date();
	searchDate: any = formatDate(new Date(), 'ymd');
	totalCheckIn:any = 0;
	totalCheckOut:any = 0;
	totalServed:any = 0;
	reson:any = 0;
	checkinName:any = 'none';
	showidadseen: any = '';
	seenID:boolean = false;
	seenAddress:boolean = false;
	origMenaces:any = [];
	menaces:any = '';
	checkinStatusValue:any = ''
	checkinType:any = 1;
	name = 'Angular 4';
	myDropDown : string;
	items = ['one', 'two', 'three'];
	origItems = ['one', 'two', 'three'];
	mnVuln:any;
	tempType: Array<any> = [
		{ name: "Student", value: "student", checked: false },
		{ name: "Outsider", value: "outsider", checked: false },
	
	];
	review_date:any = '';
	caseMangementID:any='';
	reviewClient:any = 0;
	reviewReceiver:any = '';
	checkInNameIfExist:any = '';
	selectedPlan:any = '';
	selectedPlanFee: any = '';
	planPaymentMethod: any = '';
	skipPaymentdetails: any = '';
	selectedReceiverName: any = '';
	constructor(private titleService: Title, private route: ActivatedRoute, private router: Router, private receiversService: ReceiversService, private formBuilder: FormBuilder, private authService: AuthenticationService,private renderer: Renderer2, private el: ElementRef) { }

	ngOnInit() {
		$('#loader').show();
		this.title = this.authService.generatePageTitle(this.title);
		this.titleService.setTitle(this.title);
		let page = this.route.snapshot.params['page'];

		console.log("Page: "+page);
		if (typeof page !== "undefined") this.page = page;
		this.listAllReceiver();
		this.ReceiverCheckinCount();
		this.validateaddReceiverForm();
		this.validateadCheckinReceiverForm();
		this.validateDateForm();
		this.listReceiverName();
	
		let add = this.route.snapshot.queryParams['add'];
		if (typeof add !== "undefined") {
			console.log('sff');
			this.addNewReceiver();
		}
		if(page != 'checkout'){

			this.checkinReceiver();
		}
	}

	caseMangment(){


		//CheckinCount
		this.receiversService.caseMangmentService(this.caseMangementID).subscribe(
			result => {
	
				this.reviewReceiver = result;
				this.reviewReceiver = this.reviewReceiver.data;
				$("#ReviewModel").modal("show");
				if(this.reviewReceiver[0]){
				}
			}
		);
	}

	handleDonationLimitError() {
		alert('Maximum donation limit exceeded.');
	}
	setPage(event: any) {
		this.page = this.current_page = event.page;
		this.listAllReceiver();
		this.ReceiverCheckinCount();
	}
	get fbc() { return this.CheckinReceiverForm.controls; }

	validateadCheckinReceiverForm(): void {
		this.CheckinReceiverForm = this.formBuilder.group({
			check_receiver_id: [''],
			reson:[''],
			check_in_type: [1],
			receiver_id:[''],
			address_seen:['0'],
			id_seen:['0'],
			payment_method:[''],
		});
	}

	getLocationValidator() {
		return this.showTempTYpe === 'temp' ? [Validators.required] : null;
	}
	
	clientType(value: number) {
		console.log("Type:"+value)
		if(value == 1){

			this.showTempTYpe = 'standered';
			const temptype = this.addReceiverForm.get('tempTypeStore');
		temptype.clearValidators();
		temptype.setValidators(this.getLocationValidator());
		temptype.updateValueAndValidity();
		}

		if(value == 0){
			this.showTempTYpe = 'temp';

		const temptype = this.addReceiverForm.get('tempTypeStore');
		temptype.clearValidators();
		temptype.setValidators(this.getLocationValidator());
		temptype.updateValueAndValidity();
		}
	}
	onTempType(e) {

		console.log('temptValue:'+e.target.value);
		console.log('temptValueChecked:'+e.target.checked);
		let tempnewValue = e.target.value;

		if(e.target.value == 'student' && e.target.checked){
			this.tempType[1].checked = false;
			this.tempType[0].checked = true;
		}
		if(e.target.value == 'outsider' && e.target.checked){
			this.tempType[0].checked = false;
			this.tempType[1].checked = true;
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

		
		const tempvalue = this.el.nativeElement.querySelector('#tempValue');
		this.renderer.setProperty(tempvalue, 'value', e.target.value);
		this.storeTempTYpeData = tempnewValue;
		const temptype = this.addReceiverForm.get('tempTypeStore');
		temptype.clearValidators();
		temptype.setValidators(null);
		temptype.updateValueAndValidity();
		
	}
	validateaddReceiverForm(): void {
		this.addReceiverForm = this.formBuilder.group({
			referrer_id: ['', [Validators.required]],
			company_referrer_id: [''],
			receiver_type: [1, [Validators.required]],
	
		});
	}

	checkinStatus(e){

		console.log("CheckinStatus:"+e.target.value);
		this.checkinStatusValue = e.target.value;
		this.listAllReceiver();
	}

	listReceiverName(){
		this.receiversService.listReceiverName().subscribe(
			data => {
				this.receiversData = data;
			}
		);

	}
validateDateForm():void{
	this.dateForm = this.formBuilder.group({
	   selected_date: [''],
	   calendar_date: ['']
	});
}
	selectDate(date,type){
		let dateformate  =  formatDate(date, 'ymd');
		console.log("date:"+dateformate);
		this.searchTerm = dateformate;
		this.searchDate = dateformate;
		this.listAllReceiver();
		this.ReceiverCheckinCount();
		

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
	


	stepupReceiver(id:number){
        this.receiversService.StepUp(id,this.searchDate)
			.subscribe((result) => {
				this.response = result;
				console.log('ResultStepup:'+result);
				if (result.success) {
					_notificaiton("success", result.message)
					this.listAllReceiver();
					this.ReceiverCheckinCount();
				} else {
					_notificaiton("error", result.message)
				}
			}, () => {
				$('#loader').hide();
				
			});
	}

	stepdownReceiver(id:number){
$('#loader').show();

        this.receiversService.StepDown(id,this.searchDate)
			.subscribe((result) => {
				this.response = result;
				console.log('ResultStepup:'+result);
				if (result.success) {
					_notificaiton("success", result.message)
					this.listAllReceiver();
					this.ReceiverCheckinCount();
				} else {
					_notificaiton("error", result.message)
				}
				$('#loader').hide();

			}, () => {
				$('#loader').hide();
				
			});
	}

	ReceivercheckInStatus(id,status){
//checkInStatus
$('#loader').show();

		console.log("id: "+id);
		console.log("status: "+status);
		this.receiversService.checkInStatus(id, status)
			.subscribe((result) => {
		console.log("result: "+result.success);

				if (result.success) {
					_notificaiton("success", result.message)
					this.listAllReceiver();
					this.ReceiverCheckinCount();
				} else {
					_notificaiton("error", result.message)
				}
				$('#loader').hide();

			}, () => {
				$('#loader').hide();
			});
	}

	ReceiverCheckinTop(id:number){

		$('#loader').show();

		this.receiversService.CheckinTop(id,this.searchDate)
		.subscribe((result) => {
			this.response = result;
			console.log('ResultStepup:'+result);
			if (result.success) {
				_notificaiton("success", result.message)
				this.listAllReceiver();
				this.ReceiverCheckinCount();
			} else {
				_notificaiton("error", result.message)
			}
			$('#loader').hide();

		}, () => {
			$('#loader').hide();
			
		});
	}

	ReceiverCheckinBottom(id:number){
		$('#loader').show();

		this.receiversService.CheckinBottom(id,this.searchDate)
		.subscribe((result) => {
			this.response = result;
			console.log('ResultStepup:'+result);
			if (result.success) {
				_notificaiton("success", result.message)
				this.listAllReceiver();
				this.ReceiverCheckinCount();
			} else {
				_notificaiton("error", result.message)
			}
			$('#loader').hide();

		}, () => {
			$('#loader').hide();
			
		});

	}


	deleteReceiverCheckin(id: number) {
		if (window.confirm('Are you sure you want to delete this check-in receiver?')) {
			this.receiversService.deleteCheckin(id).subscribe(
				result => {
					if (result.success) {
						_notificaiton("success", result.message)
						this.listAllReceiver();
						this.ReceiverCheckinCount();
					} else {
						_notificaiton("error", result.message)
					}
				}
			);
		}
	}

	listAllReceiver(page = '') {
		$('#loader').show();
		if (page !== '') {
			this.page = 0;
		}
		this.receiversService.listReceiver(this.searchTerm, this.page,this.checkinStatusValue)
			.subscribe((result) => {
				this.response = result;
				this.receivers = this.response.data;
				this.total_item = this.response.total;
				this.item_per_page = this.response.per_page;
				this.current_page = this.response.current_page;
				this.from_page = this.response.from;
				this.to_page = this.response.to;
				table_responsive();
				$('#loader').hide();
			}, () => {
				$('#loader').hide();
			});

	}

	editReceiver(id: number) {
		$('#loader').show();
		this.router.navigate(['./admin/receivers/edit', id]);
	}

	addNewReceiver() {
		$('#loader').show();
		this.receiversService.listReferrers().subscribe(
			data => {
				this.referrers = data.referrers;
				this.referrers.unshift({ id: '', text: "---Select Referrer---" });
				this.companyReferrers = data.company_referrers;
				this.companyReferrers.unshift({ id: '', text: "---Select Referrer---" });
				$("#AddReceiverModal").modal('show');
				$('#loader').hide();
			}
		);
	}

	changeCheckinType(type){

		this.checkinType = type;
		console.log('ReciverName:'+type)
	}
	viewHistory(id: number) {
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

	changeReferrerType(type) {
		if (type == 1) {
			this.addReceiverForm.get('referrer_id').setValidators([Validators.required]);
			this.addReceiverForm.get('company_referrer_id').setValidators(null);
			$('#AddReceiverModal .individual-referrers').show();
			$('#AddReceiverModal .company-referrers').hide();
		} else {
			this.addReceiverForm.get('referrer_id').setValidators(null);
			this.addReceiverForm.get('company_referrer_id').setValidators([Validators.required]);
			$('#AddReceiverModal .individual-referrers').hide();
			$('#AddReceiverModal .company-referrers').show();
		}
		this.addReceiverForm.get('referrer_id').updateValueAndValidity();
		this.addReceiverForm.get('company_referrer_id').updateValueAndValidity();
	}


	addReceiver(referrer) {
		if (referrer > 0) {
			if (this.addReceiverForm.invalid) { return; }
			var values = this.addReceiverForm.value;
			$("#AddReceiverModal").modal('hide');

			if (this.addReceiverForm.get('receiver_type').value == '2') {
				this.router.navigate(['./admin/receivers/add/' + values.company_referrer_id], { queryParams: { company: 1 } });
			} else {
				this.router.navigate(['./admin/receivers/add/' + values.referrer_id]);
			}
		} else {
			$("#AddReceiverModal").modal('hide');
			if (this.addReceiverForm.get('receiver_type').value == '2') {
				this.router.navigate(['./admin/receivers/add'], { queryParams: { company: 1 } });
			} else {
				this.router.navigate(['./admin/receivers/add']);
			}
		}
	}
	allDonationParcels(receiverid) {
		this.router.navigate(['./admin/donation-parcels'], { queryParams: { receiver: receiverid } });
	}
	deleteReceiver(id: number) {
		if (window.confirm('Are you sure you want to delete this receiver?')) {
			this.receiversService.deleteReceiver(id).subscribe(
				result => {
					if (result.success) {
						_notificaiton("success", result.message)
						this.listAllReceiver();
						this.ReceiverCheckinCount();
					} else {
						_notificaiton("error", result.message)
					}
				}
			);
		}
	}

	public selectedValue(e: any, name: any, form: any): void {
		form.patchValue({ [name]: e.value });
	}



	viewRecord(id: number) {
		$('#loader').show();
		this.record_detail = [];
		this.receiver_schedule = [];
		this.receiversService.editReceiver(id).subscribe(
			result => {
				this.record_detail = result;
				$("#ViewDetailModal").modal('show');
				var receiver_removed_fields = this.authService.getWebSetting('receiver_removed_fields');
				setTimeout(function () {
					remove_receiver_fields(receiver_removed_fields);
					$('#loader').hide();
				}, 100);
			}
		);
		this.receiversService.receiverSchedule(id).subscribe(
			result => {
				this.receiver_schedule = result;
			}
		);

	}
	changeReceiverStatus(id, event, referrers) {
		let status = event.target.value.trim();
		let formData = new FormData();
		formData.append('status', status);
		//if(referrers.length > 0 && status == 1){
		if (referrers.length > 0) {
			formData.append('referral_id', referrers[0].pivot.id);
		}
		this.receiversService.updateReceiverStatus(id, formData).subscribe(
			res => {
				this.response = res;
				if (res.success) {
					this.listAllReceiver();
					this.ReceiverCheckinCount();
					_notificaiton("success", this.response.message);
				} else {
					_notificaiton("error", this.response.message);
				}
				$('#loader').hide();
			},
			err => {
				$('#loader').hide();
				if (err.status == 422) {
					_notificaiton("error", err.error);
				} else {
					_notificaiton("error", err.statusText);
				}
			}
		);

	}
	checkinReceiver(){
		$('#loader').show();
		this.reson = 0;
		this.checkinName = 'none';
		this.showidadseen = '';
		this.seenID = false;
		this.seenAddress = false;
		$("#CheckinModel").modal('show');
		$("#checkinFormID").trigger('reset');
		$("#check_in_type_id").attr('checked',true);
		$("#payment_method_id").attr('checked',true);
		this.checkinType =1;
		// $('#reson').val('');
		// const reson = this.el.nativeElement.querySelector('#reson_ID');
		// this.renderer.setProperty(reson, 'value', '');
		$('#loader').hide();
	}

	ReceiverCheckinCount(){

		//CheckinCount
		this.receiversService.CheckinCount(this.searchDate).subscribe(
			result => {
				this.totalCheckIn = result.totalCheckin;
				this.totalCheckOut = result.totalCheckout;
				this.totalServed = result.totalserved;
			
			}
		);
	}

	selectOptionCheckIN() {
		//getted from event
		let  val = (<HTMLInputElement>document.getElementById("check_receiver_id")).value;


		//  this.selectedcheckOption = val;
	  }
	checkDetail(){
		let  val
		try {
			
			  val = 	(<HTMLInputElement>document.getElementById("check_receiver_id")).value;
			
		  } catch (e) {
			 val =  this.checkinName;
		  }
		console.log("CheckID:"+ 	val);
		this.receiversService.editReceiver(val).subscribe(
			result => {
				this.record_detail = result.data;

				if(result.success){
					//$("#CheckinModel").modal('hide');
					$("#ViewDetailModal").modal('show');
					var receiver_removed_fields = this.authService.getWebSetting('receiver_removed_fields');
					setTimeout(function () {
						remove_receiver_fields(receiver_removed_fields);
						$('#loader').hide();
					}, 100);
				}else{
					
					_notificaiton("error", result.message)
				}
			
				
			}
		);
		

	}

	checkinReciverName(e){
		this.checkinName = e.value
		console.log('CheckinName:'+e.value);
		
	}
	clickfirstbutton(buttonId: string) {
		const button = document.getElementById(buttonId);
		if (button) {
		  button.click();
		}
	  }
	showPaymentDetails(CheckinReceiverForm: Receivers, submit_continue: number){
	
		if (!this.CheckinReceiverForm.valid) { return; }
		$('#loader').show();

		let formData = new FormData();
		Object.entries(this.CheckinReceiverForm.value).forEach(
			([key, value]: any[]) => {

				if (key == 'registration_date') {
					formData.set(key, formatDate(value, 'ymd'));
				}else if(key == 'tempTypeStore'){
					formData.set(key, this.storeTempTYpeData);
				} else {
					formData.set(key, value);
				}
				if(key = 'check_receiver_name'){
					formData.set(key,this.checkinName);
				}

			}
		);
		this.receiversService.CheckPaymentDetails(formData).subscribe(
			res => {
				//update started
				this.checkInNameIfExist = res.receiver_full_name;
				console.log("Hello"+ JSON.stringify(res));
				//end
				
				if (res.receiver_full_name) {
					this.error = false;
						this.selectedPlan= res.plantitle,
						this.planPaymentMethod= res.paymentmethod,
						this.selectedPlanFee= res.price,
						this.selectedReceiverName= res.receiver_full_name,
						this.skipPaymentdetails= 'yes'
					$('#loader').hide();
					$("#paymentDetailsModal").modal('show');
					
					//this.listAllReceiver();
					//this.ReceiverCheckinCount();
	                // $("#checkinFormID").trigger('reset');
					// $("#CheckinModel").modal('hide');
					
				} else {
					this.error = true;

					console.log('Reason: '+res.reson);
					if(res.reson == 1){
						this.reson = 1;
						this.startValue = res.receiver_id;
					}
						if(res.id_seen == 0 || res.address_seen == 0 || res.id_seen == null || res.address_seen == null){

						this.showidadseen = 1;
						if(res.id_seen == 1){

							this.seenID = true;
						}

						if(res.address_seen == 1){
							this.seenAddress = true;

						}

						if(res.review == 0){

							this.caseMangementID = res.case_id;
							this.review_date = this.authService.getWebSetting('review_date');
							this.reviewClient = 1;
							$("#checkinFormID").trigger('reset');
							$("#CheckinModel").modal('hide');

							this.caseMangment();


						}
					}else{

						this.showidadseen = 0;
					}
					$('#loader').hide();
				
					_notificaiton("error", res.message)
				}
				// $('#loader').hide();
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
	onSubmitCheckin(CheckinReceiverForm: Receivers, submit_continue: number){

	
		if (!this.CheckinReceiverForm.valid) { return; }
		$('#loader').show();

		let formData = new FormData();
		Object.entries(this.CheckinReceiverForm.value).forEach(
			([key, value]: any[]) => {

				if (key == 'registration_date') {
					formData.set(key, formatDate(value, 'ymd'));
				}else if(key == 'tempTypeStore'){
					formData.set(key, this.storeTempTYpeData);
				} else {
					formData.set(key, value);
				}
				if(key = 'check_receiver_name'){
					formData.set(key,this.checkinName);
				}

			}
		);
		this.receiversService.Checkin(formData).subscribe(
			res => {
				//update started
				this.checkInNameIfExist = res.receiver_full_name;
				console.log("Hello"+res);
				//end
				
				if (res.success) {
					this.error = false;
					this.listAllReceiver();
					this.ReceiverCheckinCount();
	                $("#checkinFormID").trigger('reset');
					$("#CheckinModel").modal('hide');
					$("#paymentDetailsModal").modal('hide');
					
					_notificaiton("success", res.message)
				} else {
					this.error = true;

					console.log('Reason: '+res.reson);
					if(res.reson == 1){
						this.reson = 1;
						this.startValue = res.receiver_id;
					}


					

						if(res.id_seen == 0 || res.address_seen == 0 || res.id_seen == null || res.address_seen == null){

						this.showidadseen = 1;
						if(res.id_seen == 1){

							this.seenID = true;
						}

						if(res.address_seen == 1){
							this.seenAddress = true;

						}

						if(res.review == 0){

							this.caseMangementID = res.case_id;
							this.review_date = this.authService.getWebSetting('review_date');
							this.reviewClient = 1;
							$("#checkinFormID").trigger('reset');
							$("#CheckinModel").modal('hide');

							this.caseMangment();


						}
					}else{

						this.showidadseen = 0;
					}
					$('#loader').hide();
				
					_notificaiton("error", res.message)
				}
				// $('#loader').hide();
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
	onSubmit(addReceiverForm: Receivers, submit_continue: number) {
		//console.log(this.addReceiverForm.value);
		if (!this.addReceiverForm.valid) { return; }
		// $('#loader').show();
		let formData = new FormData();
		Object.entries(this.addReceiverForm.value).forEach(
			([key, value]: any[]) => {

				if (key == 'registration_date') {
					formData.set(key, formatDate(value, 'ymd'));
				}else if(key == 'tempTypeStore'){
					formData.set(key, this.storeTempTYpeData);
				} else {
					formData.set(key, value);
				}

			}
		);

		this.receiversService.addReceiver(formData).subscribe(
			res => {
				
				if (res.success) {
					this.error = false;
					this.listAllReceiver();
					this.ReceiverCheckinCount();
					$("#AddReceiverModal").modal('hide');
					_notificaiton("success", res.message)
				} else {
					this.error = true;
					_notificaiton("error", res.message)
				}
				// $('#loader').hide();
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


	changeReferralStatus(id, referrer_id, receiver_id, event) {
		let status = event.target.value.trim();
		let formData = new FormData();
		formData.append('status', status);
		this.receiversService.updateReferralStatus(id, referrer_id, receiver_id, formData).subscribe(
			res => {
				this.response = res;
				if (res.success) {
					_notificaiton("success", this.response.message);
				} else {
					_notificaiton("error", this.response.message);
				}
				this.listAllReceiver();
				this.ReceiverCheckinCount();
				this.receiversService.editReceiver(this.record_detail.id).subscribe(
					result => {
						this.record_detail = result;
					}
				);
				$('#loader').hide();
			},
			err => {
				$('#loader').hide();
				if (err.status == 422) {
					_notificaiton("error", err.error);
				} else {
					_notificaiton("error", err.statusText);
				}
			}
		);

	}

	addAction(id){
		$("#ReviewModel").modal('hide');
	
		this.router.navigate(['./admin/case-management-action/'+id]);
	}

}