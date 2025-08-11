import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { CompaniesService } from '../companies.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-list-company',
  templateUrl: './list-company.component.html',
  styleUrls: ['./list-company.component.css']
})
export class ListCompanyComponent implements OnInit {
  title = 'All Companies';
  companies: any = [];
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  private from_page:number;
  private to_page:number;
  searchTerm: string;
  response: any;

  constructor( private titleService: Title, private route: ActivatedRoute, private router: Router, private companiesService:CompaniesService, private authService:AuthenticationService ) { }
	
  ngOnInit() {
	this.title = this.authService.generatePageTitle( this.title );  
	this.titleService.setTitle(this.title);
	let page = this.route.snapshot.params['page'];
	if( typeof page !== "undefined" ) this.page = page;
	this.listAllCompany();
  }
  
  setPage(event:any){
    this.page = this.current_page = event.page;
	this.listAllCompany();
  }

  listAllCompany(page = ''){
	$('#loader').show();
	if(page!== ''){
		this.page = 0;
	} 
    this.companiesService.listCompany(this.searchTerm, this.page)
      .subscribe((result)=>{
		this.response = result;
        this.companies = this.response.data;
        this.total_item = this.response.total;
        this.item_per_page = this.response.per_page;
        this.current_page = this.response.current_page;
		this.from_page = this.response.from;
		this.to_page = this.response.to;
		table_responsive();
		$('#loader').hide();
    });	
  }	  

  editCompany(id: number){
	$('#loader').show();  
    this.router.navigate(['./admin/companies/edit', id]);
  }
  
  deleteCompany(id: number){
	if( window.confirm('Are you sure you want to delete this company?') ){
		$('#loader').show(); 
		this.companiesService.deleteCompany(id).subscribe(
		  result => {
			  if( result.success ){
				_notificaiton("success", result.message)
				this.listAllCompany();
			  }else{
				  _notificaiton("error", result.message)
			  }
			$('#loader').hide(); 
		  }
		);
	}
  }

}
