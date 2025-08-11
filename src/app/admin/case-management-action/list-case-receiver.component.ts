import { Component, OnInit, Renderer2, ElementRef } from '@angular/core';
import { Title } from '@angular/platform-browser';
// import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ReceiversService } from './receivers.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Select2OptionData } from 'ng2-select2';
import { AuthenticationService } from '../../authentication/authentication.service';
import { Receivers } from './receivers';
import { ukTelephoneValidator, ukPostcodeValidator } from '../../shared/custom-validators';
import { ReferrersService } from '../referrers/referrers.service';
import { isInteger } from '@ng-bootstrap/ng-bootstrap/util/util';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare function remove_receiver_fields(fields): any;
declare function formatDate(date, format): any;
declare var $;


@Component({
	selector: 'app-list-receiver',
	templateUrl: './list-case-receiver.component.html',
	styleUrls: ['./list-case-receiver.component.css']
})
export class CaseManagementAction implements OnInit {
	title = 'All Receivers';
	dateForm: FormGroup;
	error: boolean = false;
	error_message: string = "";
	selectedcheckOption: number = 0;
	addReceiverForm: FormGroup;
	CheckinReceiverForm: FormGroup;
	actionReceiverForm: FormGroup;
	actionupdateReceiverForm: FormGroup;
	receivers: any = [];
	referrers: Array<Select2OptionData>;
	companyReferrers: Array<Select2OptionData>;
	personIDList: Array<Select2OptionData> = [];
	startValuePerson: any = '';
	public startValue: string = '';
	public companyStartValue: string = '';
	private page: number = 0;
	private current_page: number;
	private total_item: number;
	private item_per_page: number;
	private from_page: number;
	private to_page: number;
	searchTerm: string;
	response: any;
	responseName:any;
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
	caseMangementID:any = 0;
	actionMangementID:any = 0;
	editactionValue:any = '';
	review_date:any = '';
	actionTitle:any = '';
	actionReviewMonth:any = '';
	tempType: Array<any> = [
		{ name: "Student", value: "student", checked: false },
		{ name: "Outsider", value: "outsider", checked: false },
	
	];
	 routeSub: CaseManagementAction;

	constructor(private titleService: Title, private route: ActivatedRoute, private router: Router, private receiversService: ReceiversService, private formBuilder: FormBuilder, private authService: AuthenticationService,private renderer: Renderer2, private el: ElementRef) { }

	ngOnInit() {
		$('#loader').show();
		this.title = this.authService.generatePageTitle(this.title);
		this.titleService.setTitle(this.title);
		let page = this.route.snapshot.params['page'];
		if (typeof page !== "undefined") this.page = page;
		// this.listAllReceiver();
		this.ReceiverCheckinCount();
		this.validateaddReceiverForm();
		this.validateadCheckinReceiverForm();
		this.validateDateForm();
		this.validateActionReceiverForm();
		this.validateactionupdateReceiverForm();


		let add = this.route.snapshot.queryParams['add'];
		if (typeof add !== "undefined") {
			console.log('sff');
			this.addNewReceiver();
		}
		
		
		let id = this.route.snapshot.params['id'];
		console.log('Parament:'+id);
		this.listAllReceiver(page = '',id);
		this.caseMangementID = id;
		this.ReceiverName(id);
	}
	handleDonationLimitError() {
		alert('Maximum donation limit exceeded.');
	}
	_navigate(url){
		this.router.navigate(['./admin/'+url]);
	}
	setPage(event: any) {
		this.page = this.current_page = event.page;
		this.listAllReceiver();
		this.ReceiverCheckinCount();
	}

	ReceiverName(id){

		this.receiversService.ReceiverName(id)
		.subscribe((result) => {
			this.responseName = result;
			console.log('responseName:'+this.responseName);

		}, () => {
		});


	}

	validateActionReceiverForm():void{
		this.actionReceiverForm = this.formBuilder.group({
			title: ['', [Validators.required]],
			review_month: ['', [Validators.required]],
			description: ['', [Validators.required]],
			caseMangement_id:[''],
		   
		});
	}

	validateactionupdateReceiverForm():void{
		this.actionupdateReceiverForm = this.formBuilder.group({
			action_title: ['', [Validators.required]],
			action_review_month: ['', [Validators.required]],
			action_description: ['', [Validators.required]],
			action_caseMangement_id:[''],
		   
		});
	}

	validateadCheckinReceiverForm(): void {
		this.CheckinReceiverForm = this.formBuilder.group({
			check_receiver_id: [''],
			reson:[''],
		});
	}

	getLocationValidator() {
		return this.showTempTYpe === 'temp' ? [Validators.required] : null;
	}
	

	validateaddReceiverForm(): void {
		this.addReceiverForm = this.formBuilder.group({
			referrer_id: ['', [Validators.required]],
			company_referrer_id: [''],
			receiver_type: [1, [Validators.required]],
	
		});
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

	listAllReceiver(page = '',id='') {
		$('#loader').show();
		if (page !== '') {
			this.page = 0;
		}
		this.receiversService.listReceiver(this.searchTerm, id, this.page)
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
		this.receiversService.ViewReceiver(id).subscribe(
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
	checkinReceiver(id){
		$('#loader').show();
		this.reson = 0;
		$("#CheckinModel").modal('show');
		$('#loader').hide();


	}

	addAction(){
		$('#loader').show();
		this.editactionValue = '';
		this.review_date = this.authService.getWebSetting('review_date');
		$("#addActionModel").modal('show');
		$('#loader').hide();
	}

	editAction(id){

		$('#loader').show();
		this.receiversService.editAction(id).subscribe(
			result => {
				this.editactionValue = result.action;
				this.actionTitle = result.title;
				this.actionReviewMonth = result.review_month;
				this.actionMangementID = result.id;
				this.actionupdateReceiverForm.patchValue({ 

					action_title: this.actionTitle,
					action_review_month: this.actionReviewMonth,
					action_description: this.editactionValue,

				});
				console.log('editactionValue:'+this.editactionValue);
				$("#editActionModel").modal('show');
			
			}
		);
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

	  reviewMonthCheck($event){

		console.log("ReviewMonth:"+$event.target.value);
	  }

	onSubmitAction(actionReceiverForm: Receivers, submit_continue: number){

		// return true;
		if (!this.actionReceiverForm.valid) { return; }
		// $('#loader').show();

		let formData = new FormData();
		Object.entries(this.actionReceiverForm.value).forEach(
			([key, value]: any[]) => {

				if (key == 'registration_date') {
					formData.set(key, formatDate(value, 'ymd'));
				}else if(key == 'caseMangement_id'){
					formData.set(key, this.caseMangementID);
				} else {
					formData.set(key, value);
				}

			}
		);
		this.receiversService.addAction(formData).subscribe(
			res => {
				if (res.success) {
					this.error = false;
					this.listAllReceiver('',this.caseMangementID);
		            $("#addActionModel").modal('hide');

					_notificaiton("success", res.message)
				} else {
					this.error = true;
					if(res.reson == 1){
						this.reson = 1;
					}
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

	onUpdateAction(actionupdateReceiverForm: Receivers, submit_continue: number){

		// return true;
		if (!this.actionupdateReceiverForm.valid) { return; }
		// $('#loader').show();

		let formData = new FormData();
		Object.entries(this.actionupdateReceiverForm.value).forEach(
			([key, value]: any[]) => {

				if (key == 'registration_date') {
					formData.set(key, formatDate(value, 'ymd'));
				}else if(key == 'action_caseMangement_id'){
					formData.set(key, this.actionMangementID);
				} else {
					formData.set(key, value);
				}

			}
		);
		this.receiversService.updateAction(formData).subscribe(
			res => {
				
				if (res.success) {
					this.error = false;
					this.listAllReceiver('',this.caseMangementID);
					$("#editActionModel").modal('hide');
					_notificaiton("success", res.message)
				} else {
					this.error = true;
					if(res.reson == 1){
						this.reson = 1;
					}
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


}