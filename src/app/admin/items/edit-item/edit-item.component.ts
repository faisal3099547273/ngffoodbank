import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { ItemsService } from '../items.service';
import { Select2OptionData } from 'ng2-select2';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { environment } from '../../../../environments/environment';
import { Items } from '../items';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-edit-item',
  templateUrl: './edit-item.component.html',
  styleUrls: ['./edit-item.component.css']
})
export class EditItemComponent implements OnInit {
title = 'Update Item';
  editItemForm: FormGroup;
  addCategoryForm: FormGroup;
  item: Items;
  categories: Array<Select2OptionData>;
  public parentItems: Array<Select2OptionData>;
  selectedParent: boolean;
  public startValue: string = '';
  public selectedvaluet: string = '';
  units: [];
  response:any;
  error: boolean;
  imageURL: string = "/assets/images/default.gif";
  fileToUpload: File = null;
  constructor(private route: ActivatedRoute, private router: Router, private authService: AuthenticationService, private formBuilder: FormBuilder, private itemService: ItemsService, private titleService: Title) { }

  ngOnInit() {
	$('#loader').show();
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
    this.validateItemForm();
	this.validateAddCategoryForm();
    let id = this.route.snapshot.params['id'];
	this.itemService.listUnits().subscribe(
	  data => {
		this.units = data;
	  }
	);
	this.itemService.listCategories(0).subscribe(
      data => {
        this.categories = data;
		//this.categories.unshift({id: '', text: "---Select Category---"});
		this.itemService.editItem(id).subscribe(
		  data => {
			this.item = data;
			if( this.item.image ){
				this.imageURL = environment.assets_base_url+''+this.item.image;
			}
			this.startValue = data.category_id;
			this.editItemForm.patchValue(this.item);
			$('#loader').hide();
		  }
		);
      }
    );
	this.itemService.getAllItems().subscribe(
		data => {
		this.parentItems = data;
		this.itemService.editItem(id).subscribe(
			data => {
			  this.item = data;
			  if(data.parrent == 0){
				data.parrent = '';
			  }
			  this.selectedvaluet = data.parrent;
			//   debugger;
			  this.editItemForm.patchValue(this.item);
			  $('#loader').hide();
			}
		  );
		//this.categories.unshift({id: '', text: "---Select Category---"});
		$('#loader').hide();
		}
	);
  }
  
  get fbc() { return this.editItemForm.controls; }
  
  showPreview(file: FileList){
	this.fileToUpload = file.item(0);
	this.editItemForm.patchValue({
		image: this.fileToUpload
	});
	this.editItemForm.get('image').updateValueAndValidity();
	var reader = new FileReader();
	reader.onload = (event:any) => {
		this.imageURL = event.target.result;
	}
	reader.readAsDataURL( this.fileToUpload );
  }
  
   validateAddCategoryForm():void{
	  this.addCategoryForm = this.formBuilder.group({
		 parent_id: ['', ''], 
		 title: ['', [Validators.required]],
	  });
  }
  validateItemForm():void{
	  this.editItemForm = this.formBuilder.group({
		 category_id: ['', [Validators.required]], 
		 item_name: ['', [Validators.required]], 
		 barcode: [''], 
		 image: [null], 
		 parent: [''], 
		//  total_stock: ['', [Validators.required, Validators.min(0)]],
		 total_stock: ['0'],
		 unit_id: ['0'],
		measuring_value: ['0.00'],
		 description: [''],
		 monthly_restrication:[],
	  });
  }

  onSubmit(editItemForm:Items){
	if (this.editItemForm.invalid) { return; }
	let id = this.route.snapshot.params['id'];
    $('#loader').show();
	const formData = new FormData();
	Object.entries(this.editItemForm.value).forEach(
		([key, value]: any[]) => {
		  formData.set(key, value);
		}
	);
	
    this.itemService.updateItem(id, formData).subscribe(
	 response => {
		if( response.success ){
			this.error = false;
			_notificaiton("success", response.message);
			this.router.navigate(['/admin/items']);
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
					this.editItemForm.patchValue({category_id : this.response.id});
					$("#AddCategoryModal").modal('hide');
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


  
  public selectedValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.value});
  }
  public selectedValueParent(e: any, name: any, form: any): void {
	form.patchValue({ [name]: e.value });
// debugger;
	// Only set selectedParent to true if the selected value is not empty.
	if (e.value !== '') {
	this.selectedParent = true;
	} else {
	this.selectedParent = false;
	}
}




}