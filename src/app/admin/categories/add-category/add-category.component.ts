import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { CategoriesService } from '../categories.service';
import { Select2OptionData } from 'ng2-select2';
import { Categories } from '../categories';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-add-category',
  templateUrl: './add-category.component.html',
  styleUrls: ['./add-category.component.css']
})
export class AddCategoryComponent implements OnInit {
  title = 'Add Category';
  addCategoryForm: FormGroup;
  error:boolean = false;
  error_message:string = "";
  response:any = [];
  allCategories: Array<Select2OptionData>;
  public startValue: string = '';
	//imageURL: string = "/assets/images/category.png";
  imageURL: string = "/assets/images/default.gif";
  fileToUpload: File = null;
  constructor(private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder:FormBuilder, private categoryService: CategoriesService) { }

  ngOnInit() {
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
	this.validateAddCategoryForm();
	this.categoryService.listAllCategories(0).subscribe(
	  data => {
		this.allCategories = data;
		this.allCategories.unshift({id: '', text: "---Select Parent Category---"});
		$('#loader').hide();
	  }
	)
  }
  
  validateAddCategoryForm():void{
	  this.addCategoryForm = this.formBuilder.group({
		 parent_id: ['', ''], 
		 title: ['', [Validators.required]],
		 max_item_quantity_allowed: [''],
		 image: [null],
	  });
  }
  
	showPreview(file: FileList) { 		
	this.fileToUpload = file.item(0);
	this.addCategoryForm.patchValue({
		image: this.fileToUpload
	});
	this.addCategoryForm.get('image').updateValueAndValidity();  
	var reader = new FileReader();
	reader.onload = (event:any) => {
		this.imageURL = event.target.result;
	}
	reader.readAsDataURL( this.fileToUpload );
  }

  onSubmit(addCategoryForm:Categories){
	if (this.addCategoryForm.invalid) { return; }
	$('#loader').show();  
	  const formData = new FormData();
      Object.entries(this.addCategoryForm.value).forEach(
        ([key, value]: any[]) => {
          formData.set(key, value);
        }
      );
	this.categoryService.addCategory(formData).subscribe(
		res => {
			this.response = res;
			if( this.response.success ){
				this.error = false;
				_notificaiton("success", res.message);
				this.router.navigate(['/admin/categories']);
			}else{
				this.error = true;
				_notificaiton("error", res.message);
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
		 }
	  );
  }
    
  public selectedValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.value});
  }
 

}
