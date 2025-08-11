import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { CategoriesService } from '../categories.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-list-category',
  templateUrl: './list-category.component.html',
  styleUrls: ['./list-category.component.css']
})
export class ListCategoryComponent implements OnInit {
  title = 'All Categories';
  categories: any = [];
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  private from_page:number;
  private to_page:number;
  searchTerm: string;
  response: any;

  constructor( private titleService: Title, private router: Router, private categoriesService:CategoriesService, private authService:AuthenticationService ) { }
	
  ngOnInit() {
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
	this.listAllCategory();
  }
  
  setPage(event:any){
    this.page = this.current_page = event.page;
    this.listAllCategory();
  }

  listAllCategory(page = ''){
	$('#loader').show();
	if(page!== ''){
		this.page = 0;
	}
    this.categoriesService.listCategory(this.searchTerm, this.page)
      .subscribe((res)=>{
        this.response = res;
        this.categories = this.response.data;
        this.total_item = this.response.total;
        this.item_per_page = this.response.per_page;
        this.current_page = this.response.current_page;
		this.from_page = this.response.from;
		this.to_page = this.response.to;
		table_responsive();
		$('#loader').hide(); 
    });	
  }	  

  editCategory(id: number){
    this.router.navigate(['./admin/categories/edit', id]);
  }
  
  deleteCategory(id: number){
    if( window.confirm("Are you sure you want to delete this category?") ){
		$('#loader').show();
		this.categoriesService.deleteCategory(id).subscribe(
			result => {
			  if( result.success ){
				_notificaiton("success", result.message);
				this.listAllCategory();
			  }else{
				  _notificaiton("error", result.message);
			  }
			  $('#loader').hide(); 
			}
		);
	}
  }

}
