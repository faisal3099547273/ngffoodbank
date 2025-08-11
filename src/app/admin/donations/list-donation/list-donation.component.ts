import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Select2OptionData } from 'ng2-select2';
import { DonationsService } from '../donations.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-list-donation',
  templateUrl: './list-donation.component.html',
  styleUrls: ['./list-donation.component.css']
})
export class ListDonationComponent implements OnInit {
  title = 'Incoming Donations';
  addDonationForm: FormGroup;
  donations: any = [];
  record_detail: any = [];
  donors: Array<Select2OptionData>;
  public startValue: string = '';
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  private from_page:number;
  private to_page:number;
  searchTerm: string;
  response: any;

  constructor( private titleService: Title, private route: ActivatedRoute, private router: Router, private donationsService:DonationsService, private formBuilder:FormBuilder, private authService:AuthenticationService) { }
	
  ngOnInit() {
	$('#loader').show();
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
	if( typeof this.donationsService.page !== "undefined" ) this.current_page = this.page = this.donationsService.page;
	let page = this.route.snapshot.params['page'];
	if( typeof page !== "undefined" ) this.page = page;
	this.listAllDonation();
	this.donationsService.listDonors().subscribe(
	  data => {
		this.donors = data;
		this.donors.unshift({id: '', text: "---Select Donor---"});
	  },
	  () => {
		  $('#loader').hide();
	  }
	);
	this.validateaddDonationForm();
  }
  
  setPage(event:any){
    this.page = this.current_page = event.page;
    this.listAllDonation();
  }
  
  validateaddDonationForm():void{
	  this.addDonationForm = this.formBuilder.group({
		 donor_id: ['', [Validators.required]],
	  });
  }
  
  listAllDonation(page = ''){
	$('#loader').show();
	if(page!== ''){
		this.page = 0;
	}
    this.donationsService.listDonation(this.searchTerm, this.page)
      .subscribe((res)=>{
        this.response = res;
        this.donations = this.response.data;
        this.total_item = this.response.total;
        this.item_per_page = this.response.per_page;
        this.current_page = this.response.current_page;
		this.from_page = this.response.from;
		this.to_page = this.response.to;
		table_responsive();
		$('#loader').hide();
    },() => {
			$('#loader').hide();
	});	
  }	  
  editDonation(id: number){
    this.donationsService.page = this.current_page;
    this.router.navigate(['./admin/donations/edit', id]);
  }
  addDonation(){
	if (this.addDonationForm.invalid) { return; }
	var values = this.addDonationForm.value;
	$("#AddDonationModal").modal('hide');
    this.router.navigate(['./admin/donations/add/'+values.donor_id]);
  }
  
  deleteDonation(id: number){
    if( window.confirm("Are you sure you want to delete this donation?") ){
		$('#loader').show();
		this.donationsService.deleteDonation(id).subscribe(
			result => {
			  if( result.success ){
				_notificaiton("success", result.message);
				this.listAllDonation();
			  }else{
				  _notificaiton("error", result.message);
			  }
			  $('#loader').hide(); 
			}
		);
	}
  }  


  printReceipt(id): void {
	$('#loader').show();
	$("#printframe").remove();
	$("body").append('<iframe id="printframe" name="printframe" style="height:0px;width:0px;"></iframe>');
	var newWin = window.frames["printframe"];
	this.donationsService.printDonationInvoice(id).subscribe(
		printresponse => {
			newWin.document.write(printresponse.invoice);
			newWin.print();
			$('#loader').hide();
		},
		() => {
			$('#loader').hide();
		}
	);
}


  public selectedValue(e:any, name:any, form:any): void {
    form.patchValue({[name] : e.value});
  }


viewRecord(id: number){
	$('#loader').show();
	this.record_detail = [];
	this.donationsService.editDonation(id).subscribe(
		result => {
			this.record_detail = result;
			$("#ViewDetailModal").modal('show');
			$('#loader').hide(); 
		}
	);
} 





}
