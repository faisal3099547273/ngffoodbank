import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { ReportsService } from '../reports.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ExportToCsv } from 'export-to-csv';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare function formatDate(date): any;
declare var $;

@Component({
  selector: 'app-user',
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.css']
})
export class UserComponent implements OnInit {
  title = 'Users Report';
  searchUserForm: FormGroup;
  users: any = [];
  roles: [];
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  private from_page:number;
  private to_page:number;
  searchTerm: string;
  response: any;
  blob: any;

  constructor( private titleService: Title, private formBuilder:FormBuilder, private route: ActivatedRoute, private router: Router, private authService: AuthenticationService, private reportsService:ReportsService ) { }
	
  ngOnInit() {
	  $('#loader').show();
      this.title = this.authService.generatePageTitle( this.title );  
	  this.titleService.setTitle(this.title);
	  this.validateSearchUserForm();
	  this.reportsService.listAllModuleData('role').subscribe(
		  data => {
			this.roles = data;  
		});
	  let page = this.route.snapshot.params['page'];
	  if( typeof page !== "undefined" ) this.page = page;
	  this.listAllUser();
  }
  get fbc() { return this.searchUserForm.controls; }
  
 setPage(event:any){
    this.page = this.current_page = event.page;
    this.listAllUser();
  }

  validateSearchUserForm():void{
	  this.searchUserForm = this.formBuilder.group({
		 first_name: [''], 
		 last_name: [''], 
		 phone: [''], 
		 email: [''],  
		 postcode: [''], 
		 city: [''], 
		 username: [''], 
		 user_role_id: [''],
		 status: [''],
		 from_date: [''],
		 to_date:['']
	  });
  }
	
	
	
  listAllUser(page:any = ''){
	  $('#loader').show();
		if(page!== ''){
			this.page = 0;
		}
	this.searchUserForm.value.from_date = formatDate(this.searchUserForm.value.from_date);
	this.searchUserForm.value.to_date = formatDate(this.searchUserForm.value.to_date);
	  const formData = new FormData();
      Object.entries(this.searchUserForm.value).forEach(
        ([key, value]: any[]) => {
          formData.set(key, value);
        }
      );	 
    this.reportsService.listModuleData(formData, this.page, 'user').subscribe(
		res => {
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

  clearSearch(){
	this.searchUserForm.patchValue({
		first_name: '', 
		last_name: '', 
		phone: '', 
		email: '',  
		postcode: '', 
		city: '', 
		user_role_id: '',
		username: '',
		status: '',
		from_date: '',
		to_date:''
	});
	this.listAllUser(0);
	
  }
  exportUser(){
	$('#loader').show();
	const formData = new FormData();
    Object.entries(this.searchUserForm.value).forEach(
        ([key, value]: any[]) => {
          formData.set(key, value);
        }
    );
	
    this.reportsService.exportModuleData(formData, 'user')
      .subscribe((response:any)=>{
		  const options = { 
		    filename: 'User Report',
			showLabels: true,
			useKeysAsHeaders: false,
			headers: response.columns
		  };
		  const csvExporter = new ExportToCsv(options);
		  csvExporter.generateCsv(response.data);
		  $('#loader').hide();
	   });
  }

}
