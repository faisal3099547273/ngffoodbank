import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { Select2OptionData } from 'ng2-select2';
import { StockService } from '../stock.service';
import { ItemsService } from '../../items/items.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
declare function formatDate(date, format): any;
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-edit-stock',
  templateUrl: './edit-stock.component.html',
  styleUrls: ['./edit-stock.component.css']
})

export class EditStockComponent implements OnInit {
    
  title = 'Update Stock';
  stockDetailForm: FormGroup;
  addStockItemForm: FormGroup;
  addItemForm: FormGroup;
  itemdata: any;
  error:boolean = false;
  error_message:string = "";
  response:any = [];
  sources:any = [];
  stocked_items: any = [];
  donors: Array<Select2OptionData>;
  items: Array<Select2OptionData>;
  today:any = new Date(); 
  public startValueDonor: string = '';
  public startValueCategory: string = '';
  public startValueItem: string = '';
  
  constructor(private route: ActivatedRoute, private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder:FormBuilder, private stockService: StockService, private itemService: ItemsService) { }

  ngOnInit() {
	$('#loader').show();  
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
	this.today.setDate(this.today.getDate() + 1);
	this.validateEditStockItemForm();
	let id = this.route.snapshot.params['id'];
	this.itemService.getAllItems().subscribe(
	  data => {
		this.items = data;
	  }
	);
	this.stockService.getStockSources().subscribe(
	  data => {
		this.sources = data;
	  }
	);
	
	this.stockService.editStock(id).subscribe(
      data => {
        this.stocked_items = data.items;
        this.stockDetailForm.patchValue({
            purchase_amt: data.purchase_amt,
            purchase_date: new Date(data.purchase_date),
            purchase_from: data.purchase_from
        });
		table_responsive();
		$('#loader').hide();
      }
    );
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
  
  validateEditStockItemForm():void{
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
	var values = this.addStockItemForm.value;
	values.expiry_date = formatDate(values.expiry_date, 'ymd');
	values.pivot = {};
	values.pivot.stock_quantity = values.stock_quantity;
	values.pivot.expiry_date = values.expiry_date;
	var stocked_items = this.stocked_items;
	var cnt = 0;
	if(values.item_index !== '' && values.item_index !== null){
		stocked_items.splice(values.item_index, 1);
	}
	$.map(stocked_items, function(item,i){
		if(item.id == values.id && stocked_items[i].pivot.expiry_date == values.pivot.expiry_date){cnt++;
			stocked_items[i].pivot.stock_quantity = parseInt(stocked_items[i].pivot.stock_quantity) + parseInt(values.pivot.stock_quantity);
		}
	});
	if(cnt == 0){
		stocked_items.unshift(values);
	}
	this.stocked_items = stocked_items;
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
	this.resetAllItemForms();
	$("#SubmitBtn").html('Add Item');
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
	var edit_array = this.stocked_items[id];
	this.addStockItemForm.patchValue({
		barcode: edit_array.barcode, 
		id: edit_array.id, 
		stock_quantity: edit_array.pivot.stock_quantity, 
		expiry_date: new Date(edit_array.pivot.expiry_date),  
		item_name: edit_array.item_name, 
		item_index: id, 
	});
	
	this.startValueItem = edit_array.id;
	let event:any = [];
	event.target = [];
	event.target.value = edit_array.id;
	this.loadItemDetails(event, 'id');
	$("#SubmitBtn").html('Update Item');
	//$('#loader').hide();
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

  editStock(print:boolean = false){
	  if (this.stockDetailForm.invalid && this.stocked_items.length == 0) { return; };
	  $('#loader').show();
	  let data:any = [];
      data.items = this.stocked_items;
	  this.stockDetailForm.value.purchase_date = formatDate(this.stockDetailForm.value.purchase_date, 'ymd');
	  data.purchase_detail = this.stockDetailForm.value;
      data.print_invoice = print;
	  data = Object.assign({}, data);
	  let id = this.route.snapshot.params['id'];
	  this.stockService.updateStock(id, data).subscribe(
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
  }   
  
}