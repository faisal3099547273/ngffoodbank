import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Select2OptionData } from 'ng2-select2';
import { StockService } from '../stock.service';
import { ItemsService } from '../../items/items.service';
declare function formatDate(date, format): any;
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-add-stock',
  templateUrl: './add-stock.component.html',
  styleUrls: ['./add-stock.component.css']
})

export class AddStockComponent implements OnInit {
  title = 'Add Stock';
  stockDetailForm: FormGroup;
  addStockItemForm: FormGroup;
  addItemForm: FormGroup;
  itemdata: any;
  error:boolean = false;
  error_message:string = "";
  response:any = [];
  sources:any = [];
  items: Array<Select2OptionData>;
  item_detail: any;
  public startValueDonor: string = '';
  public startValueCategory: string = '';
  public startValueItem: string = '';
  stocked_items: any = [];
  today:any = new Date(); 
  constructor(private route: ActivatedRoute, private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder:FormBuilder, private stockService: StockService, private itemService: ItemsService) {}

  ngOnInit() {
	$('#loader').show();  
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
	this.today.setDate(this.today.getDate() + 1);
	this.validateAddStockItemForm();
	let id = this.route.snapshot.params['id'];
	this.itemService.getAllItems().subscribe(
	  data => {
		this.items = data;
// 		this.items = data.map((item: any) => ({
// 			// console.log("item: "+data);
// 			id: item.id,
// 			text: item.item_name
//   }));
	  }
	);
	this.stockService.getStockSources().subscribe(
	  data => {
		this.sources = data;
	  }
	);
	table_responsive();
	$('#loader').hide();  
  }
  
  processParent($event){
	  if( $event[0] == 'items' ){
		  this.items = $event[1];
	  }else if( $event[0] == 'patchItems' ){
		  this.addStockItemForm.patchValue( $event[1] );
	  }else if( $event[0] == 'startValueItem' ){
		  this.startValueItem = $event[1];
	  }
  }	
  
  get fbc() { return this.addStockItemForm.controls; }
  
  validateAddStockItemForm():void{
	  this.stockDetailForm = this.formBuilder.group({
		 purchase_date: ['', [Validators.required]],
		 purchase_amt: ['', [Validators.required, Validators.min(1)]],
		 purchase_from: ['', [Validators.required]],
	  });
	  
	  this.addStockItemForm = this.formBuilder.group({
		 id: ['', [Validators.required]],
		 item_name: [''],
		 barcode: [''],
		 stock_quantity: ['1', [Validators.required, Validators.min(1)]],
		 expiry_date: [''],
		 item_index: ['']
	  });
  }
  
  addStockItem(){
	if (this.addStockItemForm.invalid) { return; }
	$('#loader').show();
	var values = this.addStockItemForm.value;
	values.expiry_date = formatDate(values.expiry_date, 'ymd');
	var stocked_items = this.stocked_items;
	var cnt = 0;
	if(values.item_index !== '' && values.item_index !== null){
		stocked_items.splice(values.item_index, 1);
	}
	$.map(stocked_items, function(item,i){
		if(item.id == values.id && stocked_items[i].expiry_date == values.expiry_date){
			cnt++;
			stocked_items[i].stock_quantity = parseInt(stocked_items[i].stock_quantity) + parseInt(values.stock_quantity);
		}
	});
	if(cnt == 0){
		stocked_items.unshift(values);
	}
	
	this.stocked_items = stocked_items;
	this.resetAllItemForms();
	$("#SubmitBtn").html('Add Item');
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
  
  
  editStockItem(id:number){
	$('#loader').show();
	$("#custom_parcel_type").trigger('click');
	var edit_array = this.stocked_items[id];
	edit_array.item_index = id;
	edit_array.expiry_date = new Date( edit_array.expiry_date );
	this.addStockItemForm.patchValue(edit_array);
	this.startValueItem = edit_array.id;
	this.itemService.getItem(edit_array.id, 'id', false).subscribe(
	  data => {
		this.item_detail = data;
		this.startValueCategory = data.category_id;
		$('#loader').hide();
	  });
	$("#SubmitBtn").html('Update Item');
  }
  
  resetAllItemForms(){
	this.itemdata = ''; 
	this.addStockItemForm.reset();
	this.addStockItemForm.patchValue({stock_quantity: '1'});
	this.startValueCategory = "";
	this.startValueItem = "";
  	$("#ModalHeading").html('Add New Item');
	$("#SubmitBtn").html('Add Item');
  }
  
  DeleteStockItem(id){
	this.stocked_items.splice(id, 1);
  }
  
  public ItemselectedValue(e:any, name:any, form:any): void {
	form.patchValue({id : e.value});
	form.patchValue({name : (e.value != '')?e.data[0].text:''});
	e.target = [];
	e.target.value = e.value;
	if( e.value !== this.startValueItem ) {
		this.startValueItem = e.value;
		console.log('startValueItem: '+this.startValueItem);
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
				this.addStockItemForm.patchValue({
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
						this.addStockItemForm.patchValue(data);
						if( type != 'barcode' ) { 
							$('#SubmitBtn').focus();	
						}
						this.startValueItem = data.id;
						console.log('startValueItem2: '+this.startValueItem);
					}
					this.startValueCategory = data.category_id;
				}
				$("#SubmitBtn").focus();
				if( type == 'barcode' ) this.addStockItem();
			}
			$('#loader').hide();
		  }
		);
	}
  }
  
  addStock(print:boolean = false){
	  if (this.stockDetailForm.invalid && this.stocked_items.length == 0) { return; };
	  $('#loader').show();
	  let data:any = [];
      data.items = this.stocked_items;
	  this.stockDetailForm.value.purchase_date = formatDate(this.stockDetailForm.value.purchase_date, 'ymd');
	  data.purchase_detail = this.stockDetailForm.value;
	  data = Object.assign({}, data);
	  this.stockService.addStock(data).subscribe(
		response => {
			if( response.success ){
				this.error = false;
				if(print == true){
					this.printReceipt( response.stock_id );
				}
				_notificaiton("success", response.message);
				this.router.navigate(['/admin/stock']);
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
	
	printReceipt(id): void {
		$('#loader').show();
		$("#printframe").remove();
		$("body").append('<iframe id="printframe" name="printframe" style="height:0px;width:0px;"></iframe>');
		var newWin = window.frames["printframe"];
		this.stockService.printStockInvoice(id).subscribe(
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
}