import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { UsersService } from '../users.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-list-user',
  templateUrl: './list-user.component.html',
  styleUrls: ['./list-user.component.css']
})
export class ListUserComponent implements OnInit {
  title = 'All Users';
  users: any = [];
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  private from_page:number;
  private to_page:number;
  searchTerm: string;
  response: any;

  constructor( private titleService: Title, private route: ActivatedRoute, private router: Router, private usersService:UsersService, private authService:AuthenticationService ) { }
	
  ngOnInit() {
	 $('#loader').show(); 
	 this.title = this.authService.generatePageTitle( this.title );
	 this.titleService.setTitle(this.title);
	 let page = this.route.snapshot.params['page'];
	 if( typeof page !== "undefined" ) this.page = page;
	 this.listAllUser();
  }
  
  setPage(event:any){
    this.page = this.current_page = event.page;
    this.listAllUser();
  }

  listAllUser(page = ''){
	$('#loader').show();
	if(page!== ''){
		this.page = 0;
	}    
    this.usersService.listUser(this.searchTerm, this.page)
      .subscribe((res)=>{
        this.response = res;
        this.users = this.response.data;
        this.total_item = this.response.total;
        this.item_per_page = this.response.per_page;
        this.current_page = this.response.current_page;
		this.from_page = this.response.from;
		this.to_page = this.response.to;
		table_responsive();
		$('#loader').hide();
    });	
  }	  

  editUser(id: number){
	$('#loader').show();    
    this.router.navigate(['./admin/users/edit', id]);
  }
  
  deleteUser(id: number){
	if( window.confirm('Are you sure you want to delete user account?') ){  
		$('#loader').show();
		this.usersService.deleteUser(id).subscribe(
			result => {
			  if( result.success ){
				_notificaiton("success", result.message);
				this.listAllUser();
			  }else{
				  _notificaiton("error", result.message);
			  }
			  $('#loader').hide(); 
			}
		);
	}
  }

}
