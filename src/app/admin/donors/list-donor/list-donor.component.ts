import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { DonorsService } from '../donors.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-list-donor',
  templateUrl: './list-donor.component.html',
  styleUrls: ['./list-donor.component.css']
})
export class ListDonorComponent implements OnInit {
  title = 'All Donors';
  donors: any = [];
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  private from_page:number;
  private to_page:number;
  record_detail:any = [];
  searchTerm: string;
  response: any;
  
  constructor( private titleService: Title, private route: ActivatedRoute, private router: Router, private donorsService:DonorsService, private authService:AuthenticationService ) { }
	
  ngOnInit() {
	  $('#loader').show();
	  this.title = this.authService.generatePageTitle( this.title );
	  this.titleService.setTitle(this.title);
	  let page = this.route.snapshot.params['page'];
	  if( typeof page !== "undefined" ) this.page = page;
	  this.listAllDonor();
  }
  
  setPage(event:any){
    this.page = this.current_page = event.page;
    this.listAllDonor();
  }

  listAllDonor(page:any = ''){
	$('#loader').show();
	if(page!== ''){
		this.page = 0;
	}
    this.donorsService.listDonor(this.searchTerm, this.page).subscribe(
		res => {
			this.response = res;
			this.donors = this.response.data;
			this.total_item = this.response.total;
			this.item_per_page = this.response.per_page;
			this.current_page = this.response.current_page;
			this.from_page = this.response.from;
			this.to_page = this.response.to;
			table_responsive();
			$('#loader').hide();  
		});	
  }	  

  editDonor(id: number){
    this.router.navigate(['./admin/donors/edit', id]);
  }
  
  deleteDonor(id: number){
    if( window.confirm('Are you sure you want to delete this donor?') ){
		this.donorsService.deleteDonor(id).subscribe(
		  result => {
			  if( result.success ){
				_notificaiton("success", result.message)
				this.listAllDonor();
			  }else{
				  _notificaiton("error", result.message)
			  }
		  }
		);
	}
  }
  
  
  
viewRecord(id: number){
	$('#loader').show();
	this.record_detail = [];
	this.donorsService.editDonor(id).subscribe(
		result => {
			this.record_detail = result;
			$("#ViewDetailModal").modal('show');
			$('#loader').hide(); 
		}
	);
}   
  
  
  
  
  
  
  
  
  
  
  
}
