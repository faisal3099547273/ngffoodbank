import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { StaffService } from '../staff.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-list-staff',
  templateUrl: './list-staff.component.html',
  styleUrls: ['./list-staff.component.css']
})
export class ListStaffComponent implements OnInit {
  title = 'All Staff';
  staff: any = [];
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  private from_page:number;
  private to_page:number;
  searchTerm: string;
  response: any;

  constructor( private titleService: Title, private route: ActivatedRoute, private router: Router, private staffService:StaffService, private authService:AuthenticationService ) { }
	
  ngOnInit() {
	$('#loader').show();
    this.title = this.authService.generatePageTitle( this.title );	
	this.titleService.setTitle(this.title);
	let page = this.route.snapshot.params['page'];
	if( typeof page !== "undefined" ) this.page = page;  
	this.listAllStaff();
  }
  
  setPage(event:any){
    this.page = this.current_page = event.page;
    this.listAllStaff();
  }

  listAllStaff(page = ''){
	$('#loader').show();
	if(page!== ''){
		this.page = 0;
	}
    this.staffService.listStaff(this.searchTerm, this.page)
      .subscribe((res)=>{
        //console.log(res);
        this.response = res;
        this.staff = this.response.data;
        this.total_item = this.response.total;
        this.item_per_page = this.response.per_page;
        this.current_page = this.response.current_page;
		this.from_page = this.response.from;
		this.to_page = this.response.to;
		table_responsive();
		$('#loader').hide();
    });	
  }	  
  editStaff(id: number){
    this.router.navigate(['./admin/staff/edit', id]);
  }
  
  
  deleteStaff(id: number){
    if( window.confirm("Are you sure you want to delete this staff member?") ){
		$('#loader').show(); 
      this.staffService.deleteStaff(id).subscribe(
        response => {
		  if( response.success ){
			_notificaiton("success", response.message);
          	this.listAllStaff();
		  }else{
			  _notificaiton("error", response.message);
		  }
		  $('#loader').hide(); 
        }
      );
    }
  }  
  
  
  
  
  
  
  
  

}
