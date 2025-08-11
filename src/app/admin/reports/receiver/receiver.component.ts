import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { ReportsService } from '../reports.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Select2OptionData } from 'ng2-select2';
import { ExportToCsv } from 'export-to-csv';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare function formatDate(date): any;
declare var $;

@Component({
  selector: 'app-receiver',
  templateUrl: './receiver.component.html',
  styleUrls: ['./receiver.component.css']
})
export class ReceiverComponent implements OnInit {
  title = 'Receivers Report';
  searchReceiverForm: FormGroup;
  receivers: any = [];
  referrers: Array<Select2OptionData>;
  public startValue: string = '';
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
	this.validateSearchReceiverForm();
	this.reportsService.listAllModuleDataOptions('referrer').subscribe(
		data => {
			this.referrers = data.referrers;
			this.referrers.unshift({id: '', text: "---Select Referrer---"});
	});
	let page = this.route.snapshot.params['page'];
	if( typeof page !== "undefined" ) this.page = page;
	this.listAllReceiver();
  }
  get fbc() { return this.searchReceiverForm.controls; }
  
  setPage(event:any){
    this.page = this.current_page = event.page;
    this.listAllReceiver();
  }

  validateSearchReceiverForm():void{
	  this.searchReceiverForm = this.formBuilder.group({
		 first_name: [''], 
		 last_name: [''], 
		 phone: [''], 
		 email: [''],  
		 postcode: [''], 
		 city: [''], 
		 cooking_facility: [''],
		 referrer_id: [''],
		 status: [''],
		 from_date: [''],
		 to_date:['']
	  });
  }
	
	
	
  listAllReceiver(page:any = ''){
	  $('#loader').show();
		if(page!== ''){
			this.page = 0;
		}
	this.searchReceiverForm.value.from_date = formatDate(this.searchReceiverForm.value.from_date);
	this.searchReceiverForm.value.to_date = formatDate(this.searchReceiverForm.value.to_date);
	  const formData = new FormData();
      Object.entries(this.searchReceiverForm.value).forEach(
        ([key, value]: any[]) => {
          formData.set(key, value);
        }
      );	 
    this.reportsService.listModuleData(formData, this.page, 'receiver').subscribe(
		res => {
			this.response = res;
			this.receivers = this.response.data;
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
	window.location.reload();
	/**this.searchReceiverForm.patchValue({
		first_name: '', 
		last_name: '', 
		phone: '', 
		email: '',  
		postcode: '', 
		city: '', 
		cooking_facility: '',
		referrer_id: '',
		status: '',
		from_date: '',
		to_date:''
	});
	this.startValue = '';
	this.listAllReceiver(0);**/
  }
  
  exportReceiver(){
	$('#loader').show();
	const formData = new FormData();
    Object.entries(this.searchReceiverForm.value).forEach(
        ([key, value]: any[]) => {
          formData.set(key, value);
        }
    );
	
    this.reportsService.exportModuleData(formData, 'receiver')
      .subscribe((response:any)=>{
		  const options = { 
		    filename: 'Receiver Report',
			showLabels: true,
			useKeysAsHeaders: false,
			headers: response.columns
		  };
		  const csvExporter = new ExportToCsv(options);
		  csvExporter.generateCsv(response.data);
		  $('#loader').hide();
	   });
  }


  public selectedValue(e:any, name:string, form:any): void {
    form.patchValue({[name] : e.value});
  } 


}