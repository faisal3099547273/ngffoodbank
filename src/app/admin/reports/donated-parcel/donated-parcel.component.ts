import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { ReportsService } from '../reports.service';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Select2OptionData } from 'ng2-select2';
import { ExportToCsv } from 'export-to-csv';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare function formatDate(date): any;
declare var $;

@Component({
  selector: 'app-donation',
  templateUrl: './donated-parcel.component.html',
  styleUrls: ['./donated-parcel.component.css']
})
export class DonatedParcelComponent implements OnInit {
  title = 'Outgoing Donations Report';
  searchDonationForm: FormGroup;
  donations: any = [];
  receivers: Array<Select2OptionData>;
  referrers: Array<Select2OptionData>;
  //items: Array<Select2OptionData>;
  public startValueReceiver: string = '';
  public startValueReferrer: string = '';
  public referrerVisibility: boolean = false;
  //public startValueItem: string = '';
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  private from_page:number;
  private to_page:number;
  searchTerm: string;
  response: any;
  blob: any;
  donation_status: any = [
	{ id: 0, name: 'Ready for Delivery' },
	{ id: 4, name: 'Out for Delivery' },
	{ id: 1, name: 'Delivered' },
	{ id: 2, name: 'Not Delivered' },
	{ id: 3, name: 'Cancelled' }
];
  donation_status_collection: any = [
	{ id: 0, name: 'Ready for Collection' },
	{ id: 1, name: 'Collected' },
	{ id: 2, name: 'Not Collected' },
	{ id: 3, name: 'Cancelled' }
];
  constructor( private titleService: Title, private formBuilder:FormBuilder, private route: ActivatedRoute, private router: Router, private authService: AuthenticationService, private reportsService:ReportsService ) { }
	
  ngOnInit() {
	$('#loader').show();
    this.title = this.authService.generatePageTitle( this.title );  
	this.titleService.setTitle(this.title);
	this.validateSearchDonationForm();
    this.reportsService.listAllModuleDataOptions('receiver').subscribe(
		data => {
			this.receivers = data.all_receivers;
			this.receivers.unshift({id: '', text: "---Select Client---"});
	});
	
	this.reportsService.listAllModuleDataOptions('referrer').subscribe(
		data => {
			this.referrers = data.referrers;
			this.referrers.unshift({id: '', text: "---Select Referrer---"});
	});
	/* 
    this.reportsService.listAllModuleDataOptions('item').subscribe(
		data => {
			this.items = data;
			this.items.unshift({id: '', text: "---Select Item---"});
	}); */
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
		 first_name: [''], 
		 last_name: [''], 
		 phone: [''], 
		 email: [''],  
		 postcode: [''], 
		 city: [''], 
		 receiver_id: [''],
		 receiver_type: [''],
		 referrer_id: [''],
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
    this.reportsService.listModuleData(formData, this.page, 'donation-parcel').subscribe(
		res => {
			this.response = res;
			this.donations = this.response.data;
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
	this.searchDonationForm.patchValue({
		first_name: '', 
		last_name: '', 
		phone: '', 
		email: '',  
		postcode: '', 
		receiver_type: '',
		city: '', 
		receiver_id: '',
		referrer_id: '',
		item_id: '',
		from_date: '',
		to_date:''
	});
	this.startValueReceiver = '';
	this.startValueReferrer = '';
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
    this.reportsService.exportModuleData(formData, 'donation-parcel')
      .subscribe((response:any)=>{
		  $('#loader').hide();
		  const options = { 
		    filename: 'Outgoing Parcel Report',
			showLabels: true,
			useKeysAsHeaders: false,
			headers: response.columns
		  };
		  const csvExporter = new ExportToCsv(options);
		  csvExporter.generateCsv(response.data);
	   });
  }


  public selectedValue(e:any, name:string, form:any): void {
    form.patchValue({[name] : e.value});
	if( name == 'receiver_id' ){
		this.startValueReceiver = e.value;
	}else if( name == 'referrer_id' ){
		this.startValueReferrer = e.value;
	}
  } 

  filterReceiverType(){
	  if(this.searchDonationForm.get('receiver_type').value == 2){
		  this.startValueReferrer = '';
		  this.referrerVisibility = true;
	  }else{
		  this.referrerVisibility = false;
	  }
  }	

}
