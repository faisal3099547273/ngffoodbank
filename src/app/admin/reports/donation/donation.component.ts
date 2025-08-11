import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { ReportsService } from '../reports.service';
import { Select2OptionData } from 'ng2-select2';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ExportToCsv } from 'export-to-csv';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare function formatDate(date): any;
declare var $;

@Component({
  selector: 'app-donation',
  templateUrl: './donation.component.html',
  styleUrls: ['./donation.component.css']
})
export class DonationComponent implements OnInit {
  title = 'Incoming Donations Report';
  searchDonationForm: FormGroup;
  donations: any = [];
  donors: Array<Select2OptionData>;
  items: Array<Select2OptionData>;
  public startValueDonor: string = '';
  public startValueItem: string = '';
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  private from_page:number;
  private to_page:number;
  private calculations:number;
  searchTerm: string;
  response: any;
  blob: any;

  constructor( private titleService: Title, private formBuilder:FormBuilder, private route: ActivatedRoute, private router: Router, private authService: AuthenticationService, private reportsService:ReportsService ) { }
	
  ngOnInit() {
	$('#loader').show();
    this.title = this.authService.generatePageTitle( this.title );    
	this.titleService.setTitle(this.title);
	this.validateSearchDonationForm();
    this.reportsService.listAllModuleDataOptions('donor').subscribe(
		data => {
			this.donors = data;
			this.donors.unshift({id: '', text: "---Select Donor---"});
		});
	
    this.reportsService.listAllModuleDataOptions('item').subscribe(
		data => {
			this.items = data;
			this.items.unshift({id: '', text: "---Select Item---"});
	});
	let page = this.route.snapshot.params['page'];
	if( typeof page !== "undefined" ) this.page = page;
	this.listAllDonation();
  }
  get fbc() { return this.searchDonationForm.controls; }
  
  setPage(event:any){
    this.page = this.current_page = event.page;
    this.listAllDonation();
  }

  validateSearchDonationForm():void{
	  this.searchDonationForm = this.formBuilder.group({
		 donor_id: [''],
		 donation_type: [''],
		 item_id: [''],
		 from_date: [''],
		 to_date:['']
	  });
  }
	
  listAllDonation(page:any = ''){
	$('#loader').show();
	if(page!== ''){
		this.page = 0;
	}
	this.searchDonationForm.value.from_date = formatDate(this.searchDonationForm.value.from_date);
	this.searchDonationForm.value.to_date = formatDate(this.searchDonationForm.value.to_date);
		const formData = new FormData();
		Object.entries(this.searchDonationForm.value).forEach(
        ([key, value]: any[]) => {
          formData.set(key, value);
        }
		);	 
		formData.set('report', '1');
		this.reportsService.listModuleData(formData, this.page, 'donation').subscribe(
		res => {
			let result:any = res;
			this.response = result.query1;
			this.donations = this.response.data;
			console.log(this.donations);
			this.total_item = this.response.total;
			this.item_per_page = this.response.per_page;
			this.from_page = this.response.from;
			this.to_page = this.response.to;
			this.current_page = this.response.current_page;
			this.calculations = result.query2;
			table_responsive();
			$('#loader').hide();  
		});	
  }
  
  

  clearSearch(){
	this.searchDonationForm.patchValue({
		donor_id: '', 
		donation_type: '', 
		item_id: '',
		from_date: '',
		to_date:''
	});
	this.startValueDonor = '';
	this.startValueItem = '';
	this.listAllDonation(0);
	
  }
  
  exportDonation(){
	$('#loader').show();  
	const formData = new FormData();
    Object.entries(this.searchDonationForm.value).forEach(
        ([key, value]: any[]) => {
          formData.set(key, value);
        }
    );
    this.reportsService.exportModuleData(formData, 'donation')
      .subscribe((response:any)=>{
		  $('#loader').hide();
		  const options = { 
		    filename: 'Donation Report',
			showLabels: true,
			useKeysAsHeaders: false,
			headers: response.columns
		  };
		  const csvExporter = new ExportToCsv(options);
		  csvExporter.generateCsv(response.data);
	   });
   }

  
  public selectedValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.value});
  }
 
}