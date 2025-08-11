import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CategoriesService } from '../categories.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Select2OptionData } from 'ng2-select2';
import { Categories } from '../categories';
import { environment } from '../../../../environments/environment';
declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-edit-category',
  templateUrl: './edit-category.component.html',
  styleUrls: ['./edit-category.component.css']
})
export class EditCategoryComponent implements OnInit {
	title = 'Update Category';
	imageURL: string = "/assets/images/default.gif";
	fileToUpload: File = null;
  editCategoryForm: FormGroup;
  category: Categories;
  allCategories: Array<Select2OptionData>;
  public startValue: string = '';
  response:any;
  error: boolean;
  constructor(private route: ActivatedRoute, private router: Router, private authService: AuthenticationService, private formBuilder: FormBuilder, private categoryService: CategoriesService, private titleService: Title) { }

  ngOnInit() {
	this.title = this.authService.generatePageTitle( this.title );  
	this.titleService.setTitle(this.title);
	$('#loader').show();
    this.validateCategoryForm();
    let id = this.route.snapshot.params['id'];
    this.categoryService.listAllCategories(id).subscribe(
      data => {
        this.allCategories = data;
		this.allCategories.unshift({id: '', text: "---Select Parent Category---"});
      }
    );
	this.categoryService.editCategory(id).subscribe(
      data => {
        this.category = data;
        this.editCategoryForm.patchValue(this.category);
			this.startValue = data.parent_id;
			this.imageURL = environment.assets_base_url+''+data.image;
		$('#loader').hide();
      }
    );
	
  }

  validateCategoryForm():void{
	  this.editCategoryForm = this.formBuilder.group({
		 parent_id: ['', ''], 
		 title: ['', [Validators.required]],
		 max_item_quantity_allowed: [''],
		 image: [null],
	  });
	}
	showPreview(file: FileList) { 		
		this.fileToUpload = file.item(0);
		this.editCategoryForm.patchValue({
			image: this.fileToUpload
		});
		this.editCategoryForm.get('image').updateValueAndValidity();  
		var reader = new FileReader();
		reader.onload = (event:any) => {
			this.imageURL = event.target.result;
		}
		reader.readAsDataURL( this.fileToUpload );
	  }

  onSubmit(editCategoryForm:Categories){
    if (this.editCategoryForm.invalid) { return; }
	$('#loader').show();
    let id = this.route.snapshot.params['id'];
    let categoryData = this.editCategoryForm.value;
    this.categoryService.updateCategory(id, categoryData).subscribe(
		res => {
		  this.response = res;
			if( this.response ){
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