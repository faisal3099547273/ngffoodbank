import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { ItemsService } from '../items.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-list-item',
  templateUrl: './list-item.component.html',
  styleUrls: ['./list-item.component.css']
})
export class ListItemComponent implements OnInit {
  title = 'All Items';
  items: any = [];
  record_detail: any = [];
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  private from_page:number;
  private to_page:number;
  searchTerm: string;
  response: any;

  constructor( private titleService: Title, private route: ActivatedRoute, private router: Router, private itemsService:ItemsService, private authService:AuthenticationService ) { }
	
  ngOnInit() {
	$('#loader').show();
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
	let page = this.route.snapshot.params['page'];
	if( typeof page !== "undefined" ) this.page = page;
	this.listAllItem();
  }
  
  setPage(event:any){
    this.page = this.current_page = event.page;
    this.listAllItem();
  }

  listAllItem(page = ''){
	$('#loader').show();
	if(page!== ''){
		this.page = 0;
	}
	this.itemsService.listItem(this.searchTerm, this.page)
      .subscribe((res)=>{
        this.response = res;
		this.items = this.response.data;
        this.total_item = this.response.total;
        this.item_per_page = this.response.per_page;
        this.current_page = this.response.current_page;
		this.from_page = this.response.from;
		this.to_page = this.response.to;
		table_responsive();
		$('#loader').hide();
    });	
  }	  

  editItem(id: number){
    this.router.navigate(['./admin/items/edit', id]);
  }
  
  deleteItem(id: number){
    if( window.confirm('Are you sure you want to delete this item?') ){  
		this.itemsService.deleteItem(id).subscribe(
		  response => {
			if( response.success ){
				_notificaiton("success", response.message);
				this.listAllItem();
			}else{
				_notificaiton("error", response.message);
			}
		  }
		);
	}
  }

	viewRecord(id: number){
		$('#loader').show();
		this.record_detail = [];
		this.itemsService.editItem(id).subscribe(
			result => {
				this.record_detail = result;
				$("#ViewDetailModal").modal('show');
				$('#loader').hide(); 
			}
		);
	}   

}
