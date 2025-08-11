import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup, FormArray } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { DeliveryScheduleService } from './delivery-schedule.service';
import { DonationParcelsService } from '../donation-parcels/donation-parcels.service';
import { ReceiversService } from '../receivers/receivers.service';
import { AuthenticationService } from '../../authentication/authentication.service';
import { ExportToCsv } from 'export-to-csv';
import { Select2OptionData } from 'ng2-select2';


import { JwtHelperService } from "@auth0/angular-jwt";
import { Alert } from 'selenium-webdriver';
declare function _notificaiton(status, message): any;
declare function table_responsive(id): any;
declare function date_carousel(id, type, date, schedule_type): any;
declare function formatDate(date, format): any;
declare function load_schedule_dates(data): any;
declare function remove_receiver_fields(fields): any;
declare var $;

@Component({
  selector: 'app-delivery-schedule',
  templateUrl: './delivery-schedule.component.html',
  styleUrls: ['./delivery-schedule.component.css']
})
export class DeliveryScheduleComponent implements OnInit {
parsedParcelNames: string[] = [];
  title = 'Delivery Schedule';
  printer_type: any = 'thermal';
  nd_label = 'Needs To Be Delivered/Collected';
  d_label = 'Delivered/Collected';
  notd_label = 'Not Delivered/Collected';
  print_record_module:any = '';
  deliveryScheduleForm: FormGroup;
  scheduleReceiverForm: FormGroup;
  completeDonationForm: FormGroup;
  changeDonationForm: FormGroup;
  dateForm: FormGroup;
  addReceiverScheduleForm: FormGroup;
  AssignCarrierForm: FormGroup;
  locationForm: FormGroup;
  locationsList: Array<Select2OptionData> = [];
  startValueLocation:any = '';
  locationOptions: any[] = [];
  selectedLocation: any = '';
  public startValueCarrier: string = '';
  max_service_limit: any = "";
  error:boolean = false;
  response:any = [];
  scheduleDates: any = [];
  location_id:number;
  selectedLocationId: number; 
  schedule_remove_dates: any = [];
  users: any = [];
  receiver_detail: any = [];
  schedule_date: any = '';
  donation_state:any = '1';
  activeTab: string = '';
  receiver_record_detail: any = [];
  private nd_page:number = 0;
  private nd_current_page:number;
  private nd_total_item:number;
  private nd_item_per_page:number;
  ndRecords: any = [];
  dsuRecords: any = [];
  public ndRecordsCount: any = '';
  private todo_page:number = 0;
  private todo_current_page:number;
  private todo_total_item:number;
  private todo_item_per_page:number;
  todoRecords: any = [];
  sumTotalParcel:number = 0;

  
  private d_page:number = 0;
  private d_current_page:number;
  private d_total_item:number;
  private d_item_per_page:number;
  dRecords: any = [];
  
  private ns_page:number = 0;
  private ns_current_page:number;
  private ns_total_item:number;
  private ns_item_per_page:number;
  nsRecords: any = [];
  nsRecord: any = [];
  private r_page:number = 0;
  private r_current_page:number;
  private r_total_item:number;
  private r_item_per_page:number;
  rolloverRecords: any = [];
  donation_status:any = [
		{id: 0, name: 'Ready for Delivery'},
		{id: 4, name: 'Out for Delivery'},
		{id: 1, name: 'Delivered'},
		{id: 2, name: 'Not Delivered'},
		{id: 3, name: 'Cancelled'}
  ];
  donation_status_collection:any = [
		{id: 0, name: 'Ready for Collection'},
		{id: 1, name: 'Collected'},
		{id: 2, name: 'Not Collected'},
		{id: 3, name: 'Cancelled'}
  ];
  parcel_record_detail: [];
  today:any = new Date(); 
  receiverSchedules: any;
  searchTerm:string = '';
  deliveryRequired: number;
  deliveryReqType:string = '';
  deliveryType:string = '';
  locationId:string = '';
  role_id: number = 0;
  receiver_id: any = '';
  isScheduleUsersGet = false;
  
  constructor(private titleService: Title, private route: ActivatedRoute, private router: Router, private formBuilder:FormBuilder, private deliveryScheduleService:DeliveryScheduleService, private donationParcelsService:DonationParcelsService, private authService: AuthenticationService, private receiversService:ReceiversService) { }

  ngOnInit() {
	    this.role_id = this.authService.getRoleID();
		this.deliveryRequired = this.deliveryReqType === "delivery" ? 1 : 0;
		this.deliveryReqType = this.authService.getWebSetting('deliveryType')?this.authService.getWebSetting('deliveryType'):"delivery&collection";	  
		this.selectDeliveryType();
		// this.max_service_limit = this.authService.getWebSetting('max_parcel_recevied')?this.authService.getWebSetting('max_parcel_recevied'):5;	  
// debugger;
	  	this.title = this.authService.generatePageTitle( this.title );
		this.titleService.setTitle(this.title);
		var schedule_date = this.route.snapshot.queryParams['date'];
		if( schedule_date ){
			this.schedule_date = schedule_date;
		}else{
		    this.schedule_date = formatDate(this.today, 'ymd');		
		}
		var schedule_type = this.authService.getWebSetting('schedule_type');
		date_carousel(9, 'future', this.schedule_date, schedule_type);
		this.deliveryScheduleService.getUsers()
		  .subscribe((res)=>{
			this.users = res;
			$('#loader').hide();
		},() => {
			$('#loader').hide();
		});	
		this.listAllNDRecords('', true);
		if( this.authService.hasPermission('delivery_schedule_management::need_scheduling') ){
			this.listAllNSRecords();
			this.activeTab = 'need-schedule';
		}else if( this.authService.hasPermission('delivery_schedule_management::packing') ){
			this.listAllTodoRecords();
			this.activeTab = 'todo';
		}else if( this.authService.hasPermission('delivery_schedule_management::needs_to_be_delivered') ){
			this.listAllNDRecords();
			this.activeTab = 'need-delivery';
		}else if( this.authService.hasPermission('delivery_schedule_management::delivered') ){
			this.listAllDeliveredRecords();
			this.activeTab = 'delivered';
		}else if( this.authService.hasPermission('delivery_schedule_management::not_delivered') ){
			this.listAllRolloverRecords();
			this.activeTab = 'rollover';
		}else{
			this.router.navigate(['/admin/no-record-found']);
		}
		if( schedule_date && this.authService.hasPermission('delivery_schedule_management::packing')){
			this.listAllTodoRecords();
			this.activeTab = 'todo';
		}
		this.deliveryScheduleService.listLocations().subscribe(
			data => {
			  this.locationsList = data;
			}
		  );
		this.validateScheduleReceiverForm();
		this.validateDateForm();
		this.validateCompleteDonationForm();
		this.validateChangeDonationForm();
		this.validateReceiverScheduleDateForm();
		this.validateAssignCarrierForm();
		this.validatelocationForm();
		$('#loader').hide();

		$('#ScheduleReceiver').on('hidden.bs.modal', function () {
			this.scheduleDates.length = 0;
			this.scheduleDates = [];
			this.loadScheduleDates();
		});
  }
  selectDeliveryType() {
    this.deliveryType = this.deliveryReqType;
	this.triggerRecords();
  }
  handleDonationLimitError() {
    alert('Maximum donation limit exceeded.');
  }
	ndSetPage(event:any){
		this.nd_page = this.nd_current_page = event.page;
		this.listAllNDRecords();
	}
	nsSetPage(event:any){
		this.ns_page = this.ns_current_page = event.page;
		this.listAllNSRecords();
	}
	todoSetPage(event:any){
		this.todo_page = this.todo_current_page = event.page;
		this.listAllTodoRecords();
	}
	deliveredSetPage(event:any){
		this.d_page = this.d_current_page = event.page;
		this.listAllDeliveredRecords();
	}
	rolloverSetPage(event:any){
		this.r_page = this.r_current_page = event.page;
		this.listAllRolloverRecords();
	}	
	
	listAllNDRecords(page = '', count = false){
		// alert('yes');return false;
		$('#loader').show();	
		if(page!== ''){
			this.nd_page = 0;
		}
		this.activeTab = 'need-delivery';
		var schedule_date = this.schedule_date;
		var deliveryType = this.deliveryType;
		if(count == true){
			schedule_date = "count";
		}else{	
			$("#DateFilter").show();
		}
		this.deliveryScheduleService.listNDRecords(this.nd_page, schedule_date, deliveryType,this.locationId)
		  .subscribe((res)=>{
			this.response = res;
			if(count == true){
				this.ndRecordsCount = this.response.count;
			}else{
				this.ndRecords = this.response.data;
                this.parseParcelNames(this.ndRecords);
				// console.log( "Recodrs: "+this.ndRecords.length );
				// console.log( this.ndRecords[0].parcel_receiver );
				// console.log( this.ndRecords[0].parcel_receiver.status );
				this.nd_total_item = this.response.total;
				this.nd_item_per_page = this.response.per_page;
				this.nd_current_page = this.response.current_page;
				table_responsive('NeedDevlivery');
				
			}
			console.log('CollectedInformationParcel:'+this.response.data)
			$('#loader').hide();
		},() => {
			$('#loader').hide();
		});	
	}

	parseParcelNames(data: any[]) {
		this.parsedParcelNames = data
			.filter(item => item.parcel_receiver.parcel.parcel_name)
			.map(item => {
				const parcelName = item.parcel_receiver.parcel.parcel_name;
				try {
					item.parcel_receiver.parcel.parcel_name = JSON.parse(parcelName);
				} catch (error) {
					console.error('Error parsing JSON:', error);
					item.parcel_receiver.parcel.parcel_name = null;
				}
				return item.parcel_receiver.parcel.parcel_name;
			});
	}


	exportAllNDRecords(page = '', count = false){
		$('#loader').show();	
		if(page!== ''){
			this.nd_page = 0;
		}
		var schedule_date = this.schedule_date;
		var deliveryType = this.deliveryType;
		if(count == true){
			schedule_date = "count";
		}else{	
			$("#DateFilter").show();
		}
		this.deliveryScheduleService.exportNDRecords(this.nd_page, schedule_date, deliveryType)
		.subscribe((response:any)=>{
			//console.log(response);
			const options = { 
			  filename: 'Needs to Be Delivered',
			  showLabels: true,
			  useKeysAsHeaders: false,
			  headers: response.columns
			};
			const csvExporter = new ExportToCsv(options);
			csvExporter.generateCsv(response.data);
			$('#loader').hide();
		});	
	}
	
	listAllTodoRecords(page = ''){
		$('#loader').show();	
		$("#DateFilter").show();
		if(page!== ''){
			this.todo_page = 0;
		}
		this.activeTab = 'todo';
		var deliveryType = this.deliveryType;
		this.deliveryScheduleService.listTodoRecords(this.todo_page, this.schedule_date, deliveryType,this.locationId)
		  .subscribe((res)=>{
			this.response = res;
			this.todoRecords = this.response.data;
			this.todo_total_item = this.response.total;
			this.todo_item_per_page = this.response.per_page;
			this.todo_current_page = this.response.current_page;

			for(let i=0; i<this.todoRecords.length; i++){
				console.log("Packing: "+this.todoRecords[i].receiver_referrer.receiver.total_parcel_received_count);

				this.sumTotalParcel = 0;
				let total_parcel_recived_cancled = 0;
				let subtract_value = 0;
				for(let j=0; j<this.todoRecords[i].receiver_referrer.receiver.total_parcel_count.length; j++){
					this.sumTotalParcel +=this.todoRecords[i].receiver_referrer.receiver.total_parcel_count[j].total_schedule_count;
					//console.log(this.receivers[i].total_parcel[j]); //use i instead of 0
				}
				// // console.log(this.receivers[i].total_parcel_received_count);
				total_parcel_recived_cancled = this.todoRecords[i].receiver_referrer.receiver.total_parcel_received_count + this.todoRecords[i].receiver_referrer.receiver.total_parcel_cancled_count;
				 console.log("sum:"+total_parcel_recived_cancled);
				// //max_parcel_recevied
				if(this.todoRecords[i].receiver_referrer.receiver.max_parcel_recevied > 2){

					subtract_value = this.sumTotalParcel - total_parcel_recived_cancled;
			    	console.log("subrtract:"+subtract_value);

					if(subtract_value == 1){

						this.todoRecords[i].total_parcel_count = "Next parcel is the last parcel";
					}else{
						this.todoRecords[i].total_parcel_count = "";
					}
				}else{
					this.todoRecords[i].total_parcel_count = "";


				}
		}

			table_responsive('ToDo');
			$('#loader').hide();
		},() => {
			$('#loader').hide();
		});	
	}

	exportAllTodoRecords(page = ''){
		$('#loader').show();
		$("#DateFilter").show();
		var deliveryType = this.deliveryType;
		this.deliveryScheduleService.exportTodoRecords(this.todo_page, this.schedule_date, deliveryType)
		.subscribe((response:any)=>{
			//console.log(response);
			const options = { 
			  filename: 'Todo',
			  showLabels: true,
			  useKeysAsHeaders: false,
			  headers: response.columns
			};
			const csvExporter = new ExportToCsv(options);
			csvExporter.generateCsv(response.data);
			$('#loader').hide();
		});
	}
	
	listAllDeliveredRecords(page = ''){
		$('#loader').show();	
		$("#DateFilter").show();
		if(page!== ''){
			this.d_page = 0;
		}
		this.activeTab = 'delivered';
		var deliveryType = this.deliveryType;
		this.deliveryScheduleService.listDeliveredRecords(this.d_page, this.schedule_date, deliveryType,this.locationId)
		  .subscribe((res)=>{
			this.response = res;
			this.dRecords = this.response.data;
			this.parseParcelNames(this.dRecords);
			this.d_total_item = this.response.total;
			this.d_item_per_page = this.response.per_page;
			this.d_current_page = this.response.current_page;
			table_responsive('Delivered');
			$('#loader').hide();
		},() => {
			$('#loader').hide();
		});	
	}

	
	public selectedLocationValue(e:any, name:any, form:any): void {
		form.patchValue({[name] : e.data[0].id});
		if(this.activeTab == 'need-schedule'){
			this.locationId = e.data[0].id;
			this.listAllNSRecords();
		}else if(this.activeTab == 'todo'){
			this.locationId = e.data[0].id;
			this.listAllTodoRecords();
		}else if(this.activeTab == 'need-delivery'){
			this.locationId = e.data[0].id;
			this.listAllNDRecords();
		}else if(this.activeTab == 'delivered'){
			this.locationId = e.data[0].id;
			this.listAllDeliveredRecords();
		}else if(this.activeTab == 'rollover'){
			this.listAllRolloverRecords();
		}
		
		
		
		
	  }
	listAllNSRecords(page = ''){
		$("#DateFilter").hide();
		$('#loader').show();
		if(page!== ''){
			this.ns_page = 0;
		}
		this.activeTab = 'need-schedule';
		this.deliveryScheduleService.listNSRecords(this.ns_page, this.deliveryType,this.locationId)
		  .subscribe((res)=>{
			this.response = res;
			this.nsRecords = this.response.data;
			// debugger;
			this.ns_total_item = this.response.total;
			this.ns_item_per_page = this.response.per_page;
			this.ns_current_page = this.response.current_page;
			table_responsive('NeedSchedulling');
			$('#loader').hide();
		},() => {
			$('#loader').hide();
		});	
	}
	

	listNSRecord(receiver_id = ''){
		$('#loader').show();
		this.nsRecord = [];
		this.deliveryScheduleService.listNSRecord(receiver_id)
		  .subscribe((res)=>{
			this.response = res;
			this.nsRecord = this.response.data;
			this.receiver_detail = [];
			$('#loader').hide();
		});	
	}

	listAllRolloverRecords(page = ''){
		$('#loader').show();
		$("#DateFilter").hide();
		if(page!== ''){
			this.r_page = 0;
		}
		this.activeTab = 'rollover';
		this.deliveryType= this.deliveryType
		this.deliveryScheduleService.listNSRecords(this.ns_page, this.deliveryType,this.locationId)
		this.deliveryScheduleService.listRolloverRecords(this.r_page, this.deliveryType)
		  .subscribe((res)=>{
			this.response = res;
			this.rolloverRecords = this.response.data;
			this.r_total_item = this.response.total;
			this.r_item_per_page = this.response.per_page;
			this.r_current_page = this.response.current_page;
			table_responsive('Rollover');
			$('#loader').hide();
		},() => {
			$('#loader').hide();
		});	
	} 
	
	validateDateForm():void{
		  this.dateForm = this.formBuilder.group({
			 selected_date: [''],
			 calendar_date: ['']
		  });
	}
	
	validateCompleteDonationForm():void{
	  this.completeDonationForm = this.formBuilder.group({
		 id: ['', [Validators.required]],
		 delivered_by: ['', [Validators.required]],
		 received_by: ['', [Validators.required]],
		 delivery_date: ['', [Validators.required]],
		 comments: [''],
	  });
  	}
	  validateChangeDonationForm():void{
		this.changeDonationForm = this.formBuilder.group({
		   id: ['', [Validators.required]],
		   delivered_by: ['', [Validators.required]],
		   location_id: ['', [Validators.required]],
		   received_by: ['', [Validators.required]],
		   delivery_date: ['', [Validators.required]],
		   comments: [''],
		});
		}
	
	validateScheduleReceiverForm():void{
		  this.scheduleReceiverForm = this.formBuilder.group({
			 delivery_gap: [7, [Validators.required, Validators.min(1)]],
			 schedule_start_date: ['', [Validators.required]],
			 schedule_remove_dates: this.schedule_remove_dates

		  });
	}
	validateAssignCarrierForm():void{
		  this.AssignCarrierForm = this.formBuilder.group({
			 id: ['', [Validators.required]],
			 parcel_carrier: ['', [Validators.required]],
		  });
	}
	validatelocationForm():void{
		this.locationForm = this.formBuilder.group({
			location: ['']
		});
  }
	scheduleReceiver(data){
		this.scheduleDates = [];
		//console.log( this.scheduleDates );
		$('.schedule-date-btn').hide();
		this.scheduleReceiverForm.get('schedule_start_date').reset();
		this.scheduleReceiverForm.get('delivery_gap').setValue(7);
		this.receiver_detail = data;
		$("#listScheduleModal").modal('hide');
		$("#ScheduleReceiver").modal('show');
	} 
	
	public selectedValue(e:any, name:any, form:any): void {
		form.patchValue({[name] : e.value});
		if( name == 'parcel_carrier' ) this.startValueCarrier = e.value;
	}
	
	scheduleReceiverSubmit(){
		if (this.scheduleReceiverForm.invalid) { return; }
		$(".btn-schedule-submit").attr('disabled', 'true');
		var data = this.scheduleReceiverForm.value;
		data.schedule_start_date = formatDate(data.schedule_start_date, 'ymd');
		data.schedule_remove_dates = this.scheduleDates;
		this.deliveryScheduleService.scheduleReceiver(this.receiver_detail.id, data).subscribe(
			result => {
			  if( result.success ){
				_notificaiton("success", result.message);
				this.listAllNSRecords();
				this.listAllTodoRecords();
				this.scheduleDates = [];
				$("#ScheduleReceiver").modal('hide');
				$(".btn-schedule-submit").removeAttr('disabled');
			  }else{
				  _notificaiton("error", result.message);
					$(".btn-schedule-submit").removeAttr('disabled');
			  }
			  $('#loader').hide(); 
			}
		);		
	}

	loadScheduleDates(){
		this.scheduleDates = [];
		if (this.scheduleReceiverForm.invalid) {this.scheduleDates = []; return; }
		var data = this.scheduleReceiverForm.value;
		// debugger;
		data.schedule_start_date = formatDate(data.schedule_start_date, 'ymd');
		data.service_end_time = this.receiver_detail.schedulereferrers[0].pivot.service_end_time;
		this.scheduleDates = load_schedule_dates(data);
		//console.log(this.scheduleDates);
		
	} 
 
	selectDate(date, type){
		if(type == 'calendar'){
			this.schedule_date = formatDate(date, 'ymd');
			var ymdDate = formatDate(new Date(), 'ymd');
			//console.log(this.schedule_date);
			if(this.schedule_date == ymdDate){
				$('.btn-today button').addClass('active');
			}else{
				$('.btn-today button').removeClass('active');
			}
			$("#DateCarousel").html('<div class="owl-carousel date-carousel"> </div>');
			date_carousel(9, 'future', date, '');
		} else {
			this.schedule_date = type.target.value;
		}
		var activeTab = $(".nav-link.active").attr('href');
		if(activeTab == '#ToDo'){
			this.listAllTodoRecords();
		}else if(activeTab == '#NeedDevlivery'){
			this.listAllNDRecords();
		} else if(activeTab == '#Delivered'){
			this.listAllDeliveredRecords();
		}
	}
	
	
	viewParcelDetail(id: number){
		$('#loader').show();
		this.parcel_record_detail = [];
		this.donationParcelsService.editDonationItem(id).subscribe(
			result => {
				this.parcel_record_detail = result;
				// debugger;
				//console.log(this.parcel_record_detail);
				$("#ViewParcelDetailModal").modal('show');
				$('#loader').hide(); 
			}
		);
	}  
	
	printParcelReceipt(id): void {
		$('#loader').show();
		$("#printframe").remove();
		$("body").append('<iframe id="printframe" name="printframe" style="height:0px;width:0px;"></iframe>');
		var newWin = window.frames["printframe"];
		this.donationParcelsService.printDonationInvoice(id).subscribe(
			printresponse => {
				newWin.document.write(printresponse.invoice);
				newWin.print();
				$('#loader').hide();
			},
			() => {
				$('#loader').hide();
			}
		);
	}	
	
	deleteDonationItem(id: number, status: number){
		if( window.confirm("Are you sure you want to delete this donation?") ){
			var stock_restore = 0;
			if( status != 1 ){
				if( window.confirm("Do you want to restore items in stock?") ) stock_restore = 1
			}
			$('#loader').show();
			this.donationParcelsService.deleteDonationItem(id, stock_restore).subscribe(
				result => {
				  if( result.success ){
					_notificaiton("success", result.message);
					this.listAllNDRecords();
				  }else{
					  _notificaiton("error", result.message);
				  }
				  $('#loader').hide(); 
				  this.listAllNDRecords('', true);
				}
				
			);
		}
	}  
	
	AssignCarrier(parcel_receiver: any){
		let carrier_id = parcel_receiver.parcel_carrier?parcel_receiver.parcel_carrier.id:'';
		if( parcel_receiver.id != '' ){
			
			this.AssignCarrierForm.patchValue({
				id : parcel_receiver.id,
				parcel_carrier : carrier_id
			});
			this.startValueCarrier = carrier_id;
			$("#AssignCarrierModal").modal('show');
		}
	}  	
	
	changeDonationStatus(id, event, type, callback){
		$("#loader").show();
		let status:number = event.target.value.trim();
		if( status == 3 && !window.confirm("Are you sure you want to change the status to cancel") ){
			event.target.value = event.target.getAttribute('data-selected-value');
			$("#loader").hide();
			return;
		}
		
		if(type == 'delivery' && (status == 1 || status == 2)){
			
			this.donation_state = status;
			// debugger;
			if(status == 1){
				this.completeDonationForm.get("received_by").setValidators([Validators.required]);
			}else {
				this.completeDonationForm.get("received_by").clearValidators();
				
			}
			this.donationParcelsService.editDonationItem(id).subscribe(
			  data => {
				let deliveryDate:any = '';
				if( data.delivery_date !='' && data.delivery_date != null ){
					deliveryDate = new Date(data.delivery_date);
					//$(".btn-save-delivery").text('Update');
				}else{
					//$(".btn-save-delivery").text('Add');
					deliveryDate = this.today;
				}	
				let receiverName = ( data.received_by !='' )?data.received_by:data.receiver.person.first_name+' '+data.receiver.person.last_name;  
				let deliveredBy = '';
				if( data.delivered_by !='' ){
					deliveredBy = data.delivered_by;
				}else{
					const helper = new JwtHelperService();
					let token  = localStorage.getItem('_token');
					const decodedToken = helper.decodeToken(token);
					deliveredBy = decodedToken.first_name;	
				}  
				this.completeDonationForm.patchValue({
					id : id,
					delivered_by : deliveredBy,
					received_by : receiverName,
					delivery_date : deliveryDate,
					comments : data.comments
				});
				$("#CompleteDonationModal").modal('show');
				$("#loader").hide();
			  }
			);
			
			
		} else {
			this.donation_state = status;
			// debugger;
			this.donationParcelsService.editDonationItem(id).subscribe(
				data => {
				  let deliveryDate:any = '';
				  if( data.delivery_date !='' && data.delivery_date != null ){
					  deliveryDate = new Date(data.delivery_date);
					  //$(".btn-save-delivery").text('Update');
				  }else{
					  //$(".btn-save-delivery").text('Add');
					  deliveryDate = this.today;
				  }	
				  let receiverName = ( data.received_by !='' )?data.received_by:data.receiver.person.first_name+' '+data.receiver.person.last_name;  
				  let deliveredBy = '';
				  if( data.delivered_by !='' ){
					  deliveredBy = data.delivered_by;
				  }else{
					  const helper = new JwtHelperService();
					  let token  = localStorage.getItem('_token');
					  const decodedToken = helper.decodeToken(token);
					  deliveredBy = decodedToken.first_name;	
				  }  
				  this.locationOptions = data.location_options;
				  this.location_id = data.receiver.location_id;
				  this.selectedLocationId = this.location_id;
				  this.changeDonationForm.patchValue({
					  id : id,
					  delivered_by : deliveredBy,
					  received_by : receiverName,
					  delivery_date : deliveryDate,
					  location_id: this.selectedLocationId,
					  locations:  this.locationOptions,
					  comments : data.comments
				  });
				//   debugger;
				//   this.locationOptions = data.location_options;
				  $("#ChangeDonationModal").modal('show');
				  $("#loader").hide();
				}
			  );
		}
  	}
	  ChangeDonation(id, status, callback){
		$("#loader").show();
		var values = this.changeDonationForm.value;
		  if(id == 0){
			id = values.id;
		  }
		//   debugger;
		values.delivery_date = formatDate(values.delivery_date, 'ymd');
		// values.location = values.location;
		values.location_id = this.changeDonationForm.get('location_id').value;
		console.log(values.location_id);
		const formData = new FormData();
		Object.entries(values).forEach(
		  ([key, value]: any[]) => {
			formData.set(key, value);
		  }
		);  
		this.donationParcelsService.changeDonationStatus(id, status, formData).subscribe(
		  	response => {
				
				switch( callback ){
					case 'listAllNDRecords':
						this.listAllNDRecords();
						this.listAllNDRecords('', true);
						break;
					case 'listAllRolloverRecords':
						this.listAllRolloverRecords();		
						break;
					case 'listAllDeliveredRecords':
						this.listAllDeliveredRecords();
						break;					
				}
				$("#loader").hide();
				 $("#ChangeDonationModal").modal('hide');
				_notificaiton("success", response.message);
			});
  	}
	
  	CompleteDonationStatus(id, status, callback){
		$("#loader").show();
		var values = this.completeDonationForm.value;
		  if(id == 0){
			id = values.id;
		  }
		values.delivery_date = formatDate(values.delivery_date, 'ymd');
		values.location = values.location;
		console.log(values.location);
		const formData = new FormData();
		Object.entries(values).forEach(
		  ([key, value]: any[]) => {
			formData.set(key, value);
		  }
		);  
		this.donationParcelsService.changeDonationStatus(id, status, formData).subscribe(
		  	response => {
				
				switch( callback ){
					case 'listAllNDRecords':
						this.listAllNDRecords();
						this.listAllNDRecords('', true);
						break;
					case 'listAllRolloverRecords':
						this.listAllRolloverRecords();		
						break;
					case 'listAllDeliveredRecords':
						this.listAllDeliveredRecords();
						break;					
				}
				$("#loader").hide();
				$("#CompleteDonationModal").modal('hide');
				_notificaiton("success", response.message);
			});
  	}
  	AssignCarrierSubmit(){
		$("#loader").show();
		var values = this.AssignCarrierForm.value;
		const formData = new FormData();
		Object.entries(values).forEach(
		  ([key, value]: any[]) => {
			formData.set(key, value);
		  }
		);  
		formData.set("schedule_date", this.schedule_date);
		this.deliveryScheduleService.assignCarrier(formData).subscribe(
		  	response => {
				this.ndRecords = response.data;
				console.log("Records");
				$("#loader").hide();
				$("#AssignCarrierModal").modal('hide');
				//_notificaiton("success", response.message);
			});
  	}
	moveTodoList( schedule_id ){
		$("#loader").show();
		if(schedule_id !== "" && window.confirm("Are you sure you want to move this record in Packing List?")){
			this.deliveryScheduleService.updateScheduleDate(schedule_id).subscribe(
			  data => {
				this.listAllRolloverRecords();
				$("#loader").hide();
			  }
			);
		}else{
			$("#loader").hide();
		}
	}
	
	moveToNeedDelivery( parcel_receiver_id ){
		$("#loader").show();
		if( parcel_receiver_id !== "" && window.confirm("Are you sure you want to move this record in Need To Be Delivered List?") ){
			this.deliveryScheduleService.moveRolloverToNeedDelivery(parcel_receiver_id).subscribe(
			  data => {
				this.listAllRolloverRecords();
				$("#loader").hide();
			  }
			);
		}else{
			$("#loader").hide();
		}
	}
	
	validateReceiverScheduleDateForm():void{
		  this.addReceiverScheduleForm = this.formBuilder.group({
			 id: [''],
			 receiver_referrer_id: [Validators.required],
			 schedule_date: ['', [Validators.required]]
		  });
	}

	triggerRecords(){
		if(this.deliveryType == 'delivery'){			
		  this.nd_label = 'Needs To Be Delivered';
		  this.d_label = 'Delivered';
		  this.notd_label = 'Not Delivered';
		}else if(this.deliveryType == 'collection'){		
		  this.nd_label = 'Needs To Be Collected';
		  this.d_label = 'Collected';
		  this.notd_label = 'Not Collected';
		}else if(this.deliveryType == 'delivery&collection'){			
			this.nd_label = 'Needs To Be Delivered/Collected';
			this.d_label = 'Delivered/Collected';
			this.notd_label = 'Not Delivered/Collected';
		  }
		else{			
		  this.nd_label = 'Needs To Be Delivered/Collected';
		  this.d_label = 'Delivered/Collected';
		  this.notd_label = 'Not Delivered/Collected';
		}
		if(this.activeTab == 'need-schedule'){
			this.listAllNSRecords();
		}else if(this.activeTab == 'todo'){
			this.listAllTodoRecords();
		}else if(this.activeTab == 'need-delivery'){
			this.listAllNDRecords();
		}else if(this.activeTab == 'delivered'){
			this.listAllDeliveredRecords();
		}else if(this.activeTab == 'rollover'){
			this.listAllRolloverRecords();
		}
	}
	listDeliveryScheduleUsers(page = ''){
		if(this.searchTerm != ''){
			$("#loader").show();
			this.dsuRecords = [];
			this.deliveryScheduleService.listScheduleUsers(this.searchTerm)
			.subscribe((res)=>{
					this.isScheduleUsersGet = true;
					this.response = res;
					this.dsuRecords = this.response;
					console.log(this.dsuRecords);
					$('#DeliveryScheduleUsersModal').modal('show');
					$('#loader').hide();
			},() => {
				$('#loader').hide();
			});	
		}
		
	}
	
	listReceiverSchedule(receiver_referrer_id, back_btn = true, receiver_id = ''){
		$("#loader").show();
		if(receiver_referrer_id !== ""){
			this.deliveryScheduleService.getReceiverScheduleDate(receiver_referrer_id).subscribe(
			  data => {
				if(back_btn){
					this.isScheduleUsersGet = true;
					this.receiver_id = receiver_id;
					this.listNSRecord(receiver_id);
				}
				else{
					this.isScheduleUsersGet = false;
				}
				//alert(this.isScheduleUsersGet);
				//console.log( data );
				this.addReceiverScheduleForm.get('id').reset();
	  			this.addReceiverScheduleForm.get('schedule_date').reset();
				this.addReceiverScheduleForm.get('receiver_referrer_id').reset();
				this.addReceiverScheduleForm.get('receiver_referrer_id').setValue(receiver_referrer_id);
				this.receiverSchedules = data;
				
				$('.add-new-schedule-btn').text('Add New');				
				$("#listScheduleModal").modal('show');
				$("#DeliveryScheduleUsersModal").modal('hide');
				$("#loader").hide();
			  }
			);
		}
	} 
	
	editReceiverScheduleDate(row:any){
	  this.addReceiverScheduleForm.get('id').reset();
	  this.addReceiverScheduleForm.get('schedule_date').reset();
	  //this.addReceiverScheduleForm.get('receiver_referrer_id').reset();
	  this.addReceiverScheduleForm.patchValue({
		  id : row.id,
		  receiver_referrer_id : row.receiver_referrer_id,
		  schedule_date : (row.schedule_date !== null)?new Date(row.schedule_date):'',
	  });
	  $('.add-new-schedule-btn').text('Update');
	}
	
	cancelReceiverSchedule(){
	  this.addReceiverScheduleForm.get('id').setValue('');
	  this.addReceiverScheduleForm.get('schedule_date').reset();
	  $('.add-new-schedule-btn').text('Add New');		  
	}
	
	onAddReceiverScheduleSubmit(){
		$('#loader').show();
		var values = this.addReceiverScheduleForm.value;
		let receiver_referrer_id = values.receiver_referrer_id;
		values.schedule_date = formatDate(values.schedule_date, 'ymd');
		const formData = new FormData();
		Object.entries(values).forEach(
		  ([key, value]: any[]) => {
			formData.set(key, value);
		  }
		);  
		this.deliveryScheduleService.addReceiverSchedule(formData).subscribe(
		  	res => {
			  if( res.success ){
				  this.error = false;
				  this.cancelReceiverSchedule();
				  this.receiverSchedules = res.data.original;
				  _notificaiton("success", res.message);
			  	  $('#loader').hide();	
			  }else{
				  this.error = true;
				  _notificaiton("error", res.message);
				  $('#loader').hide();
			  }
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

	deleteReceiverScheduleDate(scheduleId){
		if( scheduleId != "" && window.confirm("Are you sure you want to delete this schedule date?") ){
			$('#loader').show();
			this.deliveryScheduleService.deleteScheduleDate(scheduleId).subscribe(
				result => {
				  if( result.success ){
					this.receiverSchedules = result.data.original;  	
					_notificaiton("success", result.message);
				  }else{
					  _notificaiton("error", result.message);
				  }
				  $('#loader').hide(); 
				}
			);
		}
	}  
	
  printRecords(module): void {
	this.print_record_module = module;
	$('#PrintRecordsModal').modal('show');
}
  printRecordsSubmit(): void {
	$('#loader').show();
	$("#printframe").remove();
	$("body").append('<iframe id="printframe" name="printframe" style="height:0px;width:0px;"></iframe>');
	var newWin = window.frames["printframe"];
	this.deliveryScheduleService.printRecords(this.print_record_module, this.printer_type, this.schedule_date, this.deliveryType).subscribe(
		printresponse => {
			newWin.document.write(printresponse.invoice);
			newWin.print();
			$('#loader').hide();
		},
		() => {
			$('#loader').hide();
		}
	);
}
viewReceiver(id: number){
	$('#loader').show();
	this.receiver_record_detail = [];
	this.receiversService.editReceiver(id).subscribe(
		result => {
			//console.log(result);
			this.receiver_record_detail = result;
			$("#ViewDetailModal").modal('show');
			var receiver_removed_fields = this.authService.getWebSetting('receiver_removed_fields');
			setTimeout(function(){
				remove_receiver_fields(receiver_removed_fields);
				$('#loader').hide(); 
			}, 100);
		}
	);
}

ScheduleBack(){
	$("#listScheduleModal").modal('hide');
	$("#DeliveryScheduleUsersModal").modal('show');
}
ScheduleDonationsBack(){
	$("#listScheduleModal").modal('hide'); 
	$("#ScheduleReceiver").modal('hide');
	$("#DeliveryScheduleUsersModal").modal('show');
}

RemoveDate(date:string){
	this.schedule_remove_dates.push(date);
	const index: number = this.scheduleDates.indexOf(date);
    if (index !== -1) {
        this.scheduleDates.splice(index, 1);
    }
	//console.log(this.scheduleDates);
	// $("#ScheduleReceiver").modal('hide');
}


AdultSum(value=0){
	console.log('SumValue:'+value);
}
	
}