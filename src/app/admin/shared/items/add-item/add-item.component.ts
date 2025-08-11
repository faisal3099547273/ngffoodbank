import { Component, OnInit, EventEmitter, Output, Input } from '@angular/core';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ItemsService } from '../../../items/items.service';
import { Select2OptionData } from 'ng2-select2';
import { HttpErrorResponse } from '@angular/common/http';
declare function formatDate(date, format): any;
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-add-item',
  templateUrl: './add-item.component.html',
  styleUrls: ['./add-item.component.css']
})

export class AddItemComponent implements OnInit {
  addItemForm: FormGroup;
  addCategoryForm: FormGroup;
  addStockForm: FormGroup;
  error:boolean = false;
  error_message:string = "";
  item_id = "";
  response:any = [];
  donors: Array<Select2OptionData>;
  imageURL: string = "/assets/images/default.gif";
  fileToUpload: File = null;
  categories: Array<Select2OptionData>;
  units: Array<Select2OptionData>;
  public startValueParentCategory: string = '';
  @Output() childOutput = new EventEmitter();
  @Input() itemdata: any;
  @Input() resetItemdata: boolean;
  @Input() startValueCategory: string = '';
  @Input() startValueDonor: string = '';
  @Input() stockManagement: boolean = false;
  constructor( private formBuilder:FormBuilder, private itemService: ItemsService ) { }
  
  ngOnChanges() {
    
	if( this.itemdata == ''){
		this.startValueCategory = '';
		this.startValueDonor = '';
		this.startValueParentCategory = '';
		this.addItemForm.reset();
		this.addCategoryForm.reset();
		this.addStockForm.reset();
		this.stockType(0);
	}
	
	if( this.itemdata !== undefined && this.itemdata != '' ){
		this.startValueCategory = '';
		this.startValueDonor = '';
		this.startValueParentCategory = '';
		this.addItemForm.reset();
		this.addCategoryForm.reset();
		this.addItemForm.patchValue( this.itemdata );
		this.item_id = this.itemdata.id;
		this.startValueCategory = this.itemdata.category_id;
		this.addStockForm.reset();
		this.stockType(0);
	}
	
  }
  
  ngOnInit() {
    $('#loader').show();
	this.itemService.listDonors().subscribe(
	  data => {
		this.donors = data;
		this.donors.unshift({id: '', text: "---Select Donor---"});
	  }
	);
	this.validateAddItemForm();
	this.validateAddCategoryForm();
	this.validateAddStockForm();
	this.itemService.listUnits().subscribe(
	  data => {
		this.units = data;
	  }
	);
	
    this.itemService.listCategories(0).subscribe(
	  data => {
		this.categories = data;
		//this.categories.unshift({id: '', text: "---Select Category---"});
		$('#loader').hide();
	  }
	);
  }
  
  get fbc() { return this.addItemForm.controls; }
  
  validateAddCategoryForm():void{
	  this.addCategoryForm = this.formBuilder.group({
		 parent_id: ['', ''], 
		 title: ['', [Validators.required]],
	  });
  }

  validateAddStockForm():void{
	  this.addStockForm = this.formBuilder.group({
		 purchase_from: ['', [Validators.required]], 
		 purchase_amt: ['', [Validators.required]],
		 stock_quantity: ['', [Validators.required]],
		 expiry_date: [''],
		 stock_type: [0, [Validators.required]],
		 donor_id: [''],
	  });
  }
  
  validateAddItemForm():void{
	  this.addItemForm = this.formBuilder.group({
		 id: [''], 
		 item_name: ['', [Validators.required]], 
		 category_id: ['', [Validators.required]], 
		 barcode: [''],
		 unit_id: ['', [Validators.required]],
		 measuring_value: ['', [Validators.required]],
		 description: ['']
	  });
  }
  
 stockType(type){
    this.addStockForm.patchValue({'stock_type' : type});
	if(type == 1){
		$('#donation_stock').prop('checked', true);
		$(".donation-stock").show();
		$(".purchased-stock").hide();
		this.addStockForm.get('donor_id').setValidators(Validators.required);
		this.addStockForm.get('purchase_amt').clearValidators();
		this.addStockForm.get('purchase_from').clearValidators();
	} else {
		$('#purchased_stock').prop('checked', true);
		$(".donation-stock").hide();
		$(".purchased-stock").show();
		this.addStockForm.get('purchase_from').setValidators(Validators.required);
		this.addStockForm.get('purchase_amt').setValidators(Validators.required);
		this.addStockForm.get('donor_id').clearValidators();
	}
	
	this.addStockForm.get('purchase_from').updateValueAndValidity();
	this.addStockForm.get('purchase_amt').updateValueAndValidity();
	this.addStockForm.get('donor_id').updateValueAndValidity();
  }
  
  addItem(stock = 0){
	if (this.addItemForm.invalid) { return; }
	$('#loader').show();
	const formData = new FormData();
	var values = this.addItemForm.value;
	var itemName = this.addItemForm.value.item_name;
	  Object.entries(values).forEach(
		([key, value]: any[]) => {
		  value = ((value != '' && value !== null) || value == 0)?value:'';
		  formData.set(key, value);
		}
	  );
	  this.itemService.addItemPopup(formData).subscribe(
		res => {
			this.response = res;
			if( this.response.success ){
				this.error = false;
				this.resetItemForm();
				$("#AddItemModal").modal('hide');
				this.itemService.getAllItems().subscribe(
				  data => {
					this.childOutput.emit(["items", data]);
					this.childOutput.emit(["patchItems", {
						id: this.response.id,
						barcode: values.barcode,
						item_name: values.item_name
					}]);
					//this.childOutput.emit(["item_detail", this.response.data]);
					this.childOutput.emit(["startValueItem", this.response.id]);
					if( this.itemdata == undefined){
						this.itemdata = [];
					}
					this.itemdata.id = this.response.id;
					$('#loader').hide();
				  }
				); 
                //_notificaiton("success", 'Item added successfully');
				
				if(stock == 1){
					this.addStockForm.reset();
					this.stockType(0);
					$(".stock-prod").text(itemName);
					$("#addStockModal").modal('show');
				}
			}else{
				this.error = true;
				$('#loader').hide();
				_notificaiton("error", this.response.message);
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
  
  addStock(){
	if (this.addStockForm.invalid) { return; }
	$('#loader').show();
	const formData = new FormData();
	var values = this.addStockForm.value;
	values.expiry_date = formatDate(values.expiry_date, 'dmy');
	  Object.entries(values).forEach(
		([key, value]: any[]) => {
		  value = ((value != '' && value !== null) || value == 0)?value:'';
		  formData.set(key, value);
		}
	  );
	  formData.set('item_id', this.item_id);
	  this.itemService.addStock(formData).subscribe(
		res => {
			this.response = res;
			if( this.response.success ){
				this.error = false;
				this.itemService.getItem( this.itemdata.id, 'id', false ).subscribe(
				  data => {
					this.childOutput.emit(["item_detail", data]);
					$('#loader').hide();
				  }
				); 
                _notificaiton("success", 'Stock added successfully');
				$("#addStockModal").modal('hide');
			}else{
				this.error = true;
				$('#loader').hide();
				_notificaiton("error", this.response.message);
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
  
  public selectedValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.value});
	if( name == 'category_id' ){
		this.startValueCategory = e.value;
	}else if( name == 'parent_id' ){
		this.startValueParentCategory = e.value;
	}else if( name == 'donor_id' ){
		this.startValueDonor = e.value;
	}
  }
  
  addCategory(addCategoryForm:any){
    if (this.addCategoryForm.invalid) { return; }
	$('#loader').show();  
	const formData = new FormData();
    Object.entries(this.addCategoryForm.value).forEach(
        ([key, value]: any[]) => {
          formData.set(key, value);
        }
    );
	this.itemService.addCategory(formData).subscribe(
		res => {
			this.response = res;
			if( this.response.success ){
				this.error = false;
				_notificaiton("success", res.message);	
				this.itemService.listCategories(0).subscribe(
				  data => {
					this.categories = data;
					this.addItemForm.patchValue({category_id : this.response.id});
					this.startValueCategory = this.response.id;
					this.addCategoryForm.reset();
					$("#AddCategoryModal").modal('hide');
					$("#AddItemModal").modal('show');
					$('#loader').hide();
				  });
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
  
  resetItemForm(){
  	$("#ModalHeading").html('Add New Item');
	this.startValueCategory = '';
	this.addItemForm.reset();
  }
  
}
