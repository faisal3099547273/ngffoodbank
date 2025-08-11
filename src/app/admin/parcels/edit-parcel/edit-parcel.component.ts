import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { HttpErrorResponse } from '@angular/common/http';
import { ParcelsService } from '../parcels.service';
import { ItemsService } from '../../items/items.service';
import { Select2OptionData } from 'ng2-select2';
import { Parcels } from '../parcels';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-edit-parcel',
  templateUrl: './edit-parcel.component.html',
  styleUrls: ['./edit-parcel.component.css']
})
export class EditParcelComponent implements OnInit {
  title = 'Update Parcel';
  addParcelItemForm: FormGroup;
  addItemForm: FormGroup;
  itemdata: any;
  parcelForm: FormGroup;
  error:boolean = false;
  error_message:string = "";
  response:any = [];
  items: Array<Select2OptionData>;
  public startValueCategory: string = '';
  public startValueItem: string = '';
  parcel_items: any = [];
  print_data = "";
  constructor(private route: ActivatedRoute, private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder:FormBuilder, private parcelService: ParcelsService, private itemService: ItemsService) { }

  ngOnInit() {
	$('#loader').show();  
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
	this.validateEditParcelItemForm();
	this.validateParcelForm();
	let id = this.route.snapshot.params['id'];
	this.itemService.getAllItems().subscribe(
	  data => {
		this.items = data;
	  }
	);
	this.parcelService.editParcel(id).subscribe(
      data => {
		this.parcelForm.patchValue({
			title: data.title,
		});
        this.parcel_items = data.items;
		table_responsive();
		$('#loader').hide();
      }
    );
  }
  
  processParent($event){
	  //console.log( $event );
	  if( $event[0] == 'items' ){
		  this.items = $event[1];
	  }else if( $event[0] == 'patchItems' ){
		  this.addParcelItemForm.patchValue( $event[1] );
	  }else if( $event[0] == 'startValueItem' ){
		  this.startValueItem = $event[1];
	  }
  }
  
  get fbc() { return this.addParcelItemForm.controls; }
  
  validateEditParcelItemForm():void{
	  this.addParcelItemForm = this.formBuilder.group({
		 id: ['', [Validators.required]],
		 item_name: [''],
		 barcode: [''],
		 quantity: ['1', [Validators.required, Validators.min(1)]],
		 item_index: [''],
	  });
  }
  
  validateParcelForm():void{
	  this.parcelForm = this.formBuilder.group({
		 title: ['', [Validators.required]],
	  });
  }  
  
  addParcelItem(){
	if (this.addParcelItemForm.invalid) { return; }
	var values = this.addParcelItemForm.value;
	values.pivot = {};
	values.pivot.quantity = values.quantity;
	  
	var parcel_items = this.parcel_items;
	var cnt = 0;
	if(values.item_index !== '' && values.item_index !== null){
		parcel_items.splice(values.item_index, 1);
	}
	$.map(parcel_items, function(item,i){
		if(item.id == values.id){cnt++;
			parcel_items[i].pivot.quantity = parseInt(parcel_items[i].pivot.quantity) + parseInt(values.pivot.quantity);
		}
	});
	if(cnt == 0){
		parcel_items.unshift(values);
	}
	this.parcel_items = parcel_items;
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
  }
  
  resetAllItemForms(){
	this.itemdata = ''; 
	this.addParcelItemForm.reset();
	this.addParcelItemForm.patchValue({quantity: '1'});
	this.startValueCategory = "";
	this.startValueItem = "";
  	$("#ModalHeading").html('Add New Item');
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
  
  editParcelItem(id:number){
	$('#loader').show();
	var edit_array = this.parcel_items[id];
	this.addParcelItemForm.patchValue({
		barcode: edit_array.barcode, 
		id: edit_array.id, 
		quantity: edit_array.pivot.quantity,
		item_name: edit_array.item_name, 
		item_index: id, 
	});
	this.startValueItem = edit_array.id;
	let event:any = [];
	event.target = [];
	event.target.value = edit_array.id;
	this.loadItemDetails(event, 'id', false);
	$("#SubmitBtn").html('Update Item');
	//$('#loader').hide();
  }
  
  
  DeleteParcelItem(id){
	this.parcel_items.splice(id, 1);
	this.resetAllItemForms();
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
				this.addParcelItemForm.patchValue({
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
					//this.startValueCategory = "";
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
						this.addParcelItemForm.patchValue(data);
						if( type != 'barcode' ) { 
							$('#SubmitBtn').focus();	
						}
						this.startValueItem = data.id;
						
					}
					this.startValueCategory = data.category_id;
				}
				$("#SubmitBtn").focus();
				if( type == 'barcode' ) this.addParcelItem();
			}
			$('#loader').hide();
		  }
		);
	}
  }

  editParcel(){
	  if (this.parcel_items.length == 0 || this.parcelForm.invalid) { return; };
	  $('#loader').show();
	  let data:any = [];
      data.items = this.parcel_items;
	  data.title = this.parcelForm.value.title;
	  data = Object.assign({}, data);
	  let id = this.route.snapshot.params['id'];
	  this.parcelService.updateParcel(id, data).subscribe(
		response => {
			if( response.success ){
				this.error = false;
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