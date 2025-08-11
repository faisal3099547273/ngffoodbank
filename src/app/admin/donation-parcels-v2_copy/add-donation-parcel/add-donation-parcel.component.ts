import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { DonationParcelsService } from '../donation-parcels.service';
import { Select2OptionData } from 'ng2-select2';
import { Donations } from '../donation-parcels';
declare function _notificaiton(status, message): any;
declare function formatDate(date, format): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-add-donation-parcel',
  templateUrl: './add-donation-parcel.component.html',
  styleUrls: ['./add-donation-parcel.component.css']
})
export class AddDonationParcelComponent implements OnInit {
  title = 'Add Donation';
  donationForm: FormGroup;
  donationStatusForm: FormGroup;
  error:boolean = false;
  error_message:string = "";
  response:any = [];
  is_receiver_organization:boolean = false;
  receivers: Array<Select2OptionData>;
  public startValueIndividualReceiver: string = '00';
  individual_receivers: Array<Select2OptionData>;
  public startValueReceiver: string = '';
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
  receiver_detail: any = [];
  
  constructor(private route: ActivatedRoute, private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder:FormBuilder, private donationService: DonationParcelsService) {}
  ngOnInit() {
	$('#loader').show();  
	this.title = this.authService.generatePageTitle( this.title );
  	let id = this.route.snapshot.params['id'];
	this.titleService.setTitle(this.title);
	this.validateDonationForm();
	this.validateDonationStatusForm();
	if( id !== undefined ) this.startValueReceiver = id;
	this.donationService.getReceiver(id).subscribe(
      data => {
        this.receiver_detail = data;
		var type = 'collection';
		var status = 0;
		if(this.receiver_detail.delivery_required == 1){
			type = 'delivery';
		}
		this.donationForm.patchValue({
			type : type,
			status : status,
			receiver_id :id, 
		});
		if(this.receiver_detail.receiver_type == 2){
			this.is_receiver_organization = true;
			this.donationForm.patchValue({individual_receivers : this.receiver_detail.individual_receivers.split(',').map(Number)});
			this.startValueIndividualReceiver = this.receiver_detail.individual_receivers.split(',').map(Number);
		}	
		this.donationService.listReceivers().subscribe(
		  data => {
			this.receivers = data.all_receivers;
			this.individual_receivers = data.receiver;
		  }
		);
      }
    );	
	table_responsive();
  }

  
   validateDonationForm():void{
	  this.donationForm = this.formBuilder.group({
		 type: ['', [Validators.required]],
		 status: ['', [Validators.required]],
		 receiver_id: ['', [Validators.required]],
		 bag_qty: ['1', [Validators.required, Validators.min(1)]],
		 total_weight: [],
		 individual_receivers: ['']
	  });
	  if(this.authService.getWebSetting('package') == 'Schedule'){
		this.donationForm.get("total_weight").setValidators([Validators.required, Validators.min(0)]);
	  }
  }
    validateDonationStatusForm():void{
	  this.donationStatusForm = this.formBuilder.group({
		 delivered_by: ['', [Validators.required]],
		 received_by: [''],
		 delivery_date: ['', [Validators.required]],
		 comments: [''],
	  });
  }

  changeReceiver(event){
	let id = event.value;
	if( id != this.startValueReceiver ){
		this.startValueReceiver = id;
		this.redirectTo('./admin/donation-parcels/add/'+id);
	}
  }
  changeIndividualReceiver(event){
	  this.donationForm.patchValue({individual_receivers : event.value});
  }
  
  redirectTo(uri:string){
	   this.router.navigateByUrl('/', {skipLocationChange: true}).then(()=>
	   this.router.navigate([uri]));
  }
  printReceipt(id): void {
	$('#loader').show();
	$("#printframe").remove();
	$("body").append('<iframe id="printframe" name="printframe" style="height:0px;width:0px;"></iframe>');
	var newWin = window.frames["printframe"];
	this.donationService.printDonationInvoice(id).subscribe(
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
  
  DonationStatus(){
	if((this.donationForm.value.status == '1' || this.donationForm.value.status == '2') && this.donationForm.value.type == 'delivery'){
		$("#DonationStatusModal").modal('show');
	}
  }
   cancelStatus(){
	this.donationForm.patchValue({status : '0'});
  } 
   DonationStatusDetails(){   
	if (this.donationStatusForm.invalid) { return; }
	$("#DonationStatusModal").modal('hide');
  }   
  
  addDonationParcel(print:boolean = false){
	  if (this.donationForm.invalid) { return; };
	  $('#loader').show();
	  let data:any = [];
	  data.items_type = 1;
	  if(this.authService.getWebSetting('package') == 'Schedule'){
		data.total_weight = this.donationForm.value.total_weight;
	  }else{
		  data.total_weight = '';
	  }
	  data.bag_qty = this.donationForm.value.bag_qty;
	  data.receiver_id = this.route.snapshot.params['id'];
	  data.type = this.donationForm.value.type;
	  data.individual_receivers = this.donationForm.value.individual_receivers;
	  data.status = this.donationForm.value.status;
	  data.delivered_by = this.donationStatusForm.value.delivered_by;
	  data.received_by = this.donationStatusForm.value.received_by;
	  data.comments = this.donationStatusForm.value.comments;
	  data.delivery_date = formatDate(this.donationStatusForm.value.delivery_date, 'ymd');
	  data.created_by = this.authService.getUserFullname();
	  var schedule_id = this.route.snapshot.queryParams['schedule'];
	  var schedule_date = this.route.snapshot.queryParams['date'];
	  if( schedule_id ){
		  data.schedule_id = schedule_id;
	  }	  
	  data = Object.assign({}, data);
	  this.donationService.addDonationItem(data).subscribe(
		response => {
			if( response.success ){
				$('#loader').hide(); 
				this.error = false;
				if(print == true){
					this.printReceipt(response.parcel_receiver_id);
				}
				_notificaiton("success", response.message);
				if( schedule_id && schedule_date ){
					this.router.navigate(['/admin/delivery-schedule'], { queryParams: { date: schedule_date } });
				}else{
					this.router.navigate(['/admin/donation-parcels']);
				}
			}else{
				this.error = true;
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