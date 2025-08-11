import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { ReferrersService } from '../referrers.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-list-referrer',
  templateUrl: './list-referrer.component.html',
  styleUrls: ['./list-referrer.component.css']
})
export class ListReferrerComponent implements OnInit {
  title = 'All Referrers';
  referrers: any = [];
  record_detail: any = [];
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  private from_page:number;
  private to_page:number;
  searchTerm: string;
  response: any;

  constructor( private titleService: Title, private route: ActivatedRoute, private router: Router, private referrersService:ReferrersService, private authService:AuthenticationService ) { }
	
  ngOnInit() {
	$('#loader').show();
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
	let page = this.route.snapshot.params['page'];
	if( typeof page !== "undefined" ) this.page = page;  
	this.listAllReferrer();
  }
  
  setPage(event:any){
    this.page = this.current_page = event.page;
    this.listAllReferrer();
  }

  listAllReferrer(page = ''){
	$('#loader').show();
	if(page!== ''){
		this.page = 0;
	}   
    this.referrersService.listReferrer(this.searchTerm, this.page)
      .subscribe((res)=>{
        this.response = res;
        this.referrers = this.response.data;
        this.total_item = this.response.total;
        this.item_per_page = this.response.per_page;
        this.current_page = this.response.current_page;
		this.from_page = this.response.from;
		this.to_page = this.response.to;
		table_responsive();
		$('#loader').hide();
    });	
  }	  

	editReferrer(id: number){
		this.router.navigate(['./admin/referrers/edit', id]);
	}
  
    deleteReferrer(id: number){
		if( window.confirm("Are you sure you want to delete this referrer?") ){
			$('#loader').show(); 
		  this.referrersService.deleteReferrer(id).subscribe(
			response => {
			  if( response.success ){
				_notificaiton("success", response.message);
			  this.listAllReferrer();
			  }else{
				  _notificaiton("error", response.message);
			  }
			  $('#loader').hide(); 
			}
		  );
		}
    }

	viewRecord(id: number){
		$('#loader').show();
		this.record_detail = [];
		this.referrersService.editReferrer(id).subscribe(
			result => {
				//console.log(result);
				this.record_detail = result;
				$("#ViewDetailModal").modal('show');
				$('#loader').hide(); 
			}
		);
	}   
  
  
	changeReferrerStatus(refObj, event){
		let status = event.target.value.trim();
		let id = refObj.id;
		let formData = new FormData();
		if( refObj.person.user ){
			if( status == 1 && refObj.person.user.status == 0 && window.confirm('Do you also want to enable the user account?') ){
				formData.append('user_id', refObj.person.user.id);
			}
		}
		formData.append('status', status);
		this.referrersService.updateReferrerStatus(id, formData).subscribe(
			res => {
				this.response = res;
				if( res.success ){
					_notificaiton("success", this.response.message );
					// if( status == 1){
					// 	this.router.navigate(['./admin/delivery-schedule']);
					// }
				}else{
					_notificaiton("error", this.response.message);
				}
				$('#loader').hide();  
			},
			 err => {
				$('#loader').hide();
				if( err.status == 422 ){
					_notificaiton("error", err.error);
				}else{
					_notificaiton("error", err.statusText);
				}
			 }
		);
		
	}
  
}
