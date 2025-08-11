import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Select2OptionData } from 'ng2-select2';
import { DonationsService } from '../donations.service';
import { ItemsService } from '../../items/items.service';
import { Donations } from '../donations';
declare function formatDate(date, format): any;
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-add-donation',
  templateUrl: './add-donation.component.html',
  styleUrls: ['./add-donation.component.css']
})
export class AddDonationComponent implements OnInit {
  title = 'Add Donation';
  addDonationItemForm: FormGroup;
  addItemForm: FormGroup;
  itemdata: any;
  error:boolean = false;
  error_message:string = "";
  response:any = [];
  donors: Array<Select2OptionData>;
  items: Array<Select2OptionData>;
  public startValueDonor: string = '';
  public startValueCategory: string = '';
  public startValueItem: string = '';
  donated_items: any = [];
  donor_detail: any = [];
  today:any = new Date(); 
  constructor(private route: ActivatedRoute, private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder:FormBuilder, private donationService: DonationsService, private itemService: ItemsService) {}

  ngOnInit() {
	$('#loader').show(); 
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);	
	this.today.setDate(this.today.getDate() + 1);
	this.validateAddDonationItemForm();
	let id = this.route.snapshot.params['id'];
	this.donationService.listDonors().subscribe(
	  data => {
		this.donors = data;
		this.donors.unshift({id: '', text: "---Select Donor---"});
	  }
	);
	this.itemService.getAllItems().subscribe(
	  data => {
		this.items = data;
	  }
	);
	this.donationService.getDonor(id).subscribe(
      data => {
        this.donor_detail = data;
		$('#loader').hide();
      }
    );
	table_responsive();
  }
  
  processParent($event){
	  if( $event[0] == 'items' ){
		  this.items = $event[1];
	  }else if( $event[0] == 'patchItems' ){
		  this.addDonationItemForm.patchValue( $event[1] );
	  }else if( $event[0] == 'startValueItem' ){
		  this.startValueItem = $event[1];
	  }
  }	
  
  get fbc() { return this.addDonationItemForm.controls; }
  
  validateAddDonationItemForm():void{
	  this.addDonationItemForm = this.formBuilder.group({
		 type: ['1', [Validators.required]],
		 amount: [''],
		 id: ['', [Validators.required]],
		 item_name: [],
		 barcode: [],
		 stock_quantity: ['1', [Validators.required, Validators.min(1)]],
		 expiry_date: [''],
		 item_index: [''],
	  });
  }
  
  donationType(type){
	if(type == 1){
		$(".goods_type").removeClass('d-none');
		$(".cash_type").addClass('d-none');
		this.addDonationItemForm.get('id').setValidators(Validators.required);
		this.addDonationItemForm.get('stock_quantity').setValidators([Validators.required, Validators.min(1)]);
		this.addDonationItemForm.get('expiry_date').setValidators(Validators.required);
		this.addDonationItemForm.get('amount').clearValidators();
	} else {
		$(".goods_type").addClass('d-none');
		$(".cash_type").removeClass('d-none');
		this.addDonationItemForm.get('id').clearValidators();
		this.addDonationItemForm.get('stock_quantity').clearValidators();
		this.addDonationItemForm.get('expiry_date').clearValidators();
		this.addDonationItemForm.get('amount').setValidators([Validators.required, Validators.min(1)]);	
	}
	
	this.addDonationItemForm.get('id').updateValueAndValidity();
	this.addDonationItemForm.get('stock_quantity').updateValueAndValidity();
	this.addDonationItemForm.get('expiry_date').updateValueAndValidity();
	this.addDonationItemForm.get('amount').updateValueAndValidity();
  }
  
  addDonationItem(){
	if (this.addDonationItemForm.invalid) { return; }
	$('#loader').show();
	var values = this.addDonationItemForm.value;
	values.expiry_date = formatDate(values.expiry_date, 'ymd');
	var donated_items = this.donated_items;
	var cnt = 0;
	if(values.item_index !== '' && values.item_index !== null){
		donated_items.splice(values.item_index, 1);
	}
	$.map(donated_items, function(item,i){
		if(item.id == values.id && donated_items[i].expiry_date == values.expiry_date){cnt++;
			donated_items[i].stock_quantity = parseInt(donated_items[i].stock_quantity) + parseInt(values.stock_quantity);
		}
	});
	if(cnt == 0){
		donated_items.unshift(values);
	}
	
	this.donated_items = donated_items;
	this.resetAllItemForms();
	table_responsive();
	setTimeout(function(){
		if( cnt == 0 ){
			$(".table-responsive tr:first-child").addClass('highlite');
		}else{
			$(".table-responsive tr.item-"+values.id).addClass('highlite');
		}
	}, 10);
	
	setTimeout(function(){
		$(".table-responsive tr.item-"+values.id).removeClass('highlite');
	}, 500);
	$("#SubmitBtn").html('Add Item');
	$('#loader').hide();
  }
  
  ViewItemDetail(){
  	$("#ModalHeading").html('Update Item');
	if( this.fbc.id.value != '' ){
		this.itemdata = ''; 
		let event:any = [];
		event.target = [];
		event.target.value = this.fbc.id.value;
		this.loadItemDetails(event, 'id', true);
	}
  }
  
  editDonationItem(id:number){
	$('#loader').show();
	var edit_array = this.donated_items[id];
	edit_array.item_index = id;
	let expiryDateValue = edit_array.expiry_date ? new Date(edit_array.expiry_date) : null;

	this.addDonationItemForm.patchValue({
		barcode: edit_array.barcode, 
		id: edit_array.id, 
		stock_quantity: edit_array.stock_quantity, 
		expiry_date: expiryDateValue,  
		item_name: edit_array.item_name, 
		item_index: id, 
	});
	
	this.startValueItem = edit_array.id;
	let event:any = [];
	event.target = [];
	event.target.value = edit_array.id;
	this.loadItemDetails(event, 'id');
	$("#SubmitBtn").html('Update Item');
	$('#loader').hide();
  }
  
  resetAllItemForms(){
	this.itemdata = ''; 
	this.addDonationItemForm.reset();
	this.addDonationItemForm.patchValue({
		stock_quantity: '1',
		type: '1',
	});
	this.startValueCategory = "";
	this.startValueItem = "";
  	$("#ModalHeading").html('Add New Item');
	$("#SubmitBtn").html('Add Item');
  }
  
  DeleteDonationItem(id){
	this.donated_items.splice(id, 1);
  }
  
  public ItemselectedValue(e:any, name:any, form:any): void {
	form.patchValue({id : e.value});
	form.patchValue({name : (e.value != '')?e.data[0].text:''});
	e.target = [];
	e.target.value = e.value;
	if( e.value !== this.startValueItem ) {
		this.startValueItem = e.value;
		this.loadItemDetails(e, 'id', false);
	}
  }
  
  loadItemDetails(event, type, patch = false){
	let barcode:string = event.target.value;
	if(  barcode != '' ){
		$('#loader').show();  
		this.itemService.getItem(event.target.value, type, patch).subscribe(
		  data => {
			if($.isEmptyObject(data)){
				this.addDonationItemForm.patchValue({
					id: '',
				});
				this.startValueItem = "";
				if(type == 'barcode'){
					if( window.confirm("No product found against barcode #"+barcode+" Do you want to add?") ){
						this.itemdata = {'barcode' : barcode};
						$("#AddItemModal").modal('show');
					}
				}
			} else{
				if( patch ) {
					this.itemdata = data;
				}else{
					$("#ModalHeading").html('Add New Item');
					if(data.master == true){
						if(type == 'barcode'){
							if( window.confirm("No product found against barcode #"+barcode+" Do you want to add?") ){
								let response = data;
								response.id = "";
								this.itemdata = response;
								$("#AddItemModal").modal('show');
							}
						}
					} else{
						this.addDonationItemForm.patchValue(data);
						if( type != 'barcode' ) { 
							$('#SubmitBtn').focus();	
						}
						this.startValueItem = data.id;
						
					}
					this.startValueCategory = data.category_id;
				}
				$("#SubmitBtn").focus();
				if( type == 'barcode' ) this.addDonationItem();
			}
			$('#loader').hide();
		  }
		);
	}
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
  
  addCashDonation(print:boolean = false){
	if (this.addDonationItemForm.invalid ) { return; };
	$('#loader').show();
	const formData = new FormData();
	var values = this.addDonationItemForm.value;
	Object.entries(values).forEach(
		([key, value]: any[]) => {
		  formData.set(key, value);
		}
	);
	formData.set('donor_id', this.route.snapshot.params['id']);
	this.donationService.addDonation(formData).subscribe(
		response => {
			if( response.success ){
				this.error = false;
				if(print == true){
					this.printReceipt(response.donation_id);
				}
				_notificaiton("success", response.message);
				this.router.navigate(['/admin/donations']);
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
  
  
  addDonation(print:boolean = false){
	  if (this.donated_items.length == 0) { return; };
	  $('#loader').show();
	  let data:any = [];
      data.items = this.donated_items;
	  data.type = 1;
	  data.donor_id = this.route.snapshot.params['id'];
	  data = Object.assign({}, data);
	  this.donationService.addDonation(data).subscribe(
		response => {
			if( response.success ){
				this.error = false;
				if(print == true){
					this.printReceipt(response.donation_id);
				}
				_notificaiton("success", response.message);
				this.router.navigate(['/admin/donations']);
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
 
}