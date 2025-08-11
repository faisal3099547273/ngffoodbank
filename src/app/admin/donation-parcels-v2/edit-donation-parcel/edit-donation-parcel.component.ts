import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { DonationParcelsService } from '../donation-parcels.service';
import { Select2OptionData } from 'ng2-select2';
import { Donations } from '../donation-parcels';
import { JwtHelperService } from "@auth0/angular-jwt";
declare function _notificaiton(status, message): any;
declare function formatDate(date, format): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-edit-donation-parcel',
  templateUrl: './edit-donation-parcel.component.html',
  styleUrls: ['./edit-donation-parcel.component.css']
})
export class EditDonationParcelComponent implements OnInit {
  title = 'Update Donation';
  donationForm: FormGroup;
  donationStatusForm: FormGroup;
  error:boolean = false;
  error_message:string = "";
  response:any = [];
  receivers: Array<Select2OptionData>;
  public options: Select2Options;
  public startValueIndividualReceiver:any = [];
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
  today:any = new Date();
  constructor(private route: ActivatedRoute, private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder:FormBuilder, private donationService: DonationParcelsService) { }

  ngOnInit() {
	$('#loader').show();  
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
	this.validateDonationForm();
	this.validateDonationStatusForm();
  	let id = this.route.snapshot.params['id'];
    this.donationService.editDonationItem(id).subscribe(
      data => {
        this.receiver_detail = data.receiver;
		table_responsive();
		this.donationForm.patchValue({
			type : data.type,
			status : data.status,
			individual_receivers : data.individual_receivers.split(',').map(Number)
		});
		if(this.authService.getWebSetting('package') == 'Schedule'){
			this.donationForm.patchValue({'total_weight' : data.total_weight});
		}
		
		
		let deliveryDate:any = '';
		if( data.delivery_date !='' && data.delivery_date != null ){
			deliveryDate = new Date(data.delivery_date);
			$(".btn-save-delivery").text('Update');
		}else{
			$(".btn-save-delivery").text('Add');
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
		this.donationStatusForm.patchValue({
			delivered_by : deliveredBy,
			received_by : receiverName,
			delivery_date : deliveryDate,
			comments : data.comments
		});
		this.startValueIndividualReceiver = data.individual_receivers.split(',').map(Number);		
		this.donationService.listReceivers().subscribe(
		  data => {
			this.individual_receivers = data.receiver;
		  }
		);
      }
    );
    
	/* this.donationService.listReceivers().subscribe(
	  data => {
		this.receivers =  data.all_receivers;
		this.receivers.unshift({id: '', text: "---Please select---"});
	  }
	); */
  }

  
  validateDonationForm():void{
	  this.donationForm = this.formBuilder.group({
		 type: ['', [Validators.required]],
		 status: ['', [Validators.required]],
		 bag_qty: ['1', [Validators.required, Validators.min(1)]],
		 total_weight: [''],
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

  changeIndividualReceiver(event){
	  this.donationForm.value.individual_receivers = event.value;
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
  
  editDonationParcel(print:boolean = false){
	  if (this.donationForm.invalid) { return; };
	  $('#loader').show();
	  let data:any = [];
	  data.items_type = 1;
      data.print_invoice = print;
	  if(this.authService.getWebSetting('package') == 'Schedule'){
		data.total_weight = this.donationForm.value.total_weight;
	  }else{
		  data.total_weight = '';
	  }
	  data.bag_qty = this.donationForm.value.bag_qty;
	  data.type = this.donationForm.value.type;
	  data.status = this.donationForm.value.status;
	  data.individual_receivers = this.donationForm.value.individual_receivers;
	  data.delivered_by = this.donationStatusForm.value.delivered_by;
	  data.received_by = this.donationStatusForm.value.received_by;
	  data.comments = this.donationStatusForm.value.comments;
	  data.delivery_date = formatDate(this.donationStatusForm.value.delivery_date, 'ymd');
	  data = Object.assign({}, data);	  
	  let id = this.route.snapshot.params['id'];
	  this.donationService.updateDonationItem(id, data).subscribe(
		response => {
			if( response.success ){
				this.error = false;
				if(print == true){
					this.printReceipt(id);
				}
				_notificaiton("success", response.message);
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
		$("#BagQtyModal").modal('hide');
  }   
  
  public selectedValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.value});
  }
 
}