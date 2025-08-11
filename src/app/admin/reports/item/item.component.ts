import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { ReportsService } from '../reports.service';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { Select2OptionData } from 'ng2-select2';
import { ExportToCsv } from 'export-to-csv';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-item',
  templateUrl: './item.component.html',
  styleUrls: ['./item.component.css']
})
export class ItemComponent implements OnInit {
  title = 'Items Report';
  searchItemForm: FormGroup;
  items: any = [];
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  private from_page:number;
  private to_page:number;
  searchTerm: string;
  response: any;
  categories: Array<Select2OptionData>;
  public startValue: string = '';
  units: [];
  blob: any;

  constructor( private titleService: Title, private formBuilder:FormBuilder, private route: ActivatedRoute, private router: Router, private authService: AuthenticationService, private reportsService:ReportsService ) { }
	
  ngOnInit() {
	$('#loader').show();
    this.title = this.authService.generatePageTitle( this.title );    
	this.titleService.setTitle(this.title);
	  this.validateSearchItemForm();
	  this.reportsService.listCategories(0).subscribe(
		  data => {
			this.categories = data;
		  }
		);
		this.reportsService.listAllModuleData('unit').subscribe(
		  data => {
			this.units = data;
		  }
		);
	  let page = this.route.snapshot.params['page'];
	  if( typeof page !== "undefined" ) this.page = page;
	  this.listAllItem();
  }
  
  get fbc() { return this.searchItemForm.controls; }
  
  setPage(event:any){
    this.page = this.current_page = event.page;
    this.listAllItem();
  }

  validateSearchItemForm():void{
	  this.searchItemForm = this.formBuilder.group({
		 item_name: [''], 
		 barcode: [''],
		 category_id: [''],
		 stock_operator: [''],
		 total_stock: ['']
	  });
  }
	
	
	
  listAllItem(page:any = ''){
	  $('#loader').show();
		if(page!== ''){
			this.page = 0;
		}
	  const formData = new FormData();
      Object.entries(this.searchItemForm.value).forEach(
        ([key, value]: any[]) => {
          formData.set(key, value);
        }
      );	 
    this.reportsService.listModuleData(formData, this.page, 'item').subscribe(
		res => {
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

  clearSearch(){
	this.startValue = "";
	this.searchItemForm.patchValue({
		item_name: '', 
		barcode: '',
		category_id: '',
		stock_operator: '',
		total_stock: ''
	});
	this.listAllItem(0);
  }
  
  exportItem(){
	$('#loader').hide();
	const formData = new FormData();
    Object.entries(this.searchItemForm.value).forEach(
        ([key, value]: any[]) => {
          formData.set(key, value);
        }
    );
	
    this.reportsService.exportModuleData(formData, 'item')
      .subscribe((response:any)=>{
		  const options = { 
		    filename: 'Inventory Report',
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
	this.startValue = e.value;
  } 
 
}