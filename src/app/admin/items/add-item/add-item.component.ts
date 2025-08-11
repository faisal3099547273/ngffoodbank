	import { Component, OnInit } from '@angular/core';
	import { Title } from '@angular/platform-browser';
	import { Router } from '@angular/router';
	import { HttpErrorResponse } from '@angular/common/http';
	import { AuthenticationService } from '../../../authentication/authentication.service';
	import { FormBuilder, Validators, FormGroup } from '@angular/forms';
	import { ItemsService } from '../items.service';
	import { Select2OptionData } from 'ng2-select2';
	import { Items } from '../items';
	declare function _notificaiton(status, message): any;
	declare var $;

	@Component({
	selector: 'app-add-item',
	templateUrl: './add-item.component.html',
	styleUrls: ['./add-item.component.css']
	})
	export class AddItemComponent implements OnInit {
	title = 'Add Item';
	addItemForm: FormGroup;
	selectedParent: boolean = true;
	addCategoryForm: FormGroup;
	error:boolean = false;
	error_message:string = "";
	response:any = [];
	units: [];
	imageURL: string = "/assets/images/default.gif";
	fileToUpload: File = null;
	public categories: Array<Select2OptionData>;
	public parentItems: Array<Select2OptionData>;
	public startValue: string = '';
		
	constructor(private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder:FormBuilder, private itemService: ItemsService) {}

	ngOnInit() {
		$('#loader').show();
		this.title = this.authService.generatePageTitle( this.title );
		this.titleService.setTitle(this.title);
		this.validateAddItemForm();
		this.validateAddCategoryForm();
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
		
		this.itemService.getAllItems().subscribe(
			data => {
			this.parentItems = data;
		// 	this.parentItems = data.map((item: any) => ({
		// 	// console.log("item: "+data);
		// 	id: item.id,
		// 	text: item.item_name
        //    }));

// 		   this.parentItems.unshift({
//     id: '',
//     text: '---Please Select---'
//   });
// 			//this.categories.unshift({id: '', text: "---Select Category---"});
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
	validateAddItemForm():void{
		this.addItemForm = this.formBuilder.group({
			category_id: ['', [Validators.required]], 
			item_name: ['', [Validators.required]], 
			barcode: [''], 
			parent: [''], 
			image: [null], 
			total_stock: ['0'],
			unit_id: ['0'],
			measuring_value: ['0.00'],
			description: [''],
			monthly_restrication:[''],
		});
	}
	
	showPreview(file: FileList){
		this.fileToUpload = file.item(0);
		this.addItemForm.patchValue({
			image: this.fileToUpload
		});
		this.addItemForm.get('image').updateValueAndValidity(); 
		var reader = new FileReader();
		reader.onload = (event:any) => {
			this.imageURL = event.target.result;
		}
		reader.readAsDataURL( this.fileToUpload );
	}

	searchItem(event){
		let barcode:string = event.target.value.trim();
		if(  barcode != '' ){
			$('#loader').show();  
			this.itemService.searchItembyBarcodeNew(event.target.value).subscribe(
			data => {
				if($.isEmptyObject(data)){
				} else{
					if(data.master == false){
						_notificaiton("error", 'Item already exists');					
					} else {
						this.addItemForm.patchValue(data);
					}
				}
				$('#loader').hide();
			}
			);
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
						this.startValue = this.response.id;
						this.addItemForm.patchValue({category_id : this.response.id});
						$("#AddCategoryModal").modal('hide');
						$('#loader').hide();
					});
				}else{
					this.error = true;
					_notificaiton("error", res.message);
					$('#loader').hide();
				}
			}
		);
	}
	
	redirectTo(uri:string){
		this.router.navigateByUrl('/', {skipLocationChange: true}).then(()=>
		this.router.navigate([uri]));
		$('html,body').animate({ scrollTop: 0 }, 'slow');
	}

	itemSumbit(redirect = true){
		if (this.addItemForm.invalid) { return; }
		$('#loader').show();
		const formData = new FormData();
		Object.entries(this.addItemForm.value).forEach(
			([key, value]: any[]) => {
			formData.set(key, value);
			}
		);
		//formData.set('person_id', '1');	
		
		this.itemService.addItem(formData).subscribe(
			response => {
				if( response.success ){
					this.error = false;
					_notificaiton("success", response.message);
					if(redirect == true){
						this.router.navigate(['/admin/items']);
					} else {
						
						this.redirectTo('./admin/items/add');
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
	public selectedValueParent(e: any, name: any, form: any): void {
		form.patchValue({ [name]: e.value });
	
		// Only set selectedParent to true if the selected value is not empty.
		if (e.value !== '') {
		this.selectedParent = true;
		} else {
		this.selectedParent = false;
		}
	}
	}