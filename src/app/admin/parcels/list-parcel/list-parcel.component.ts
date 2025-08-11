import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ParcelsService } from '../parcels.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-list-parcel',
  templateUrl: './list-parcel.component.html',
  styleUrls: ['./list-parcel.component.css']
})
export class ListParcelComponent implements OnInit {
  title = 'All Parcels';
  addParcelForm: FormGroup;
  parcels: any = [];
  record_detail: any = [];
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  private from_page:number;
  private to_page:number;
  searchTerm: string;
  response: any;

  constructor( private titleService: Title, private route: ActivatedRoute, private router: Router, private parcelsService:ParcelsService, private formBuilder:FormBuilder, private authService:AuthenticationService) { }
	
  ngOnInit() {
	$('#loader').show();
    this.title = this.authService.generatePageTitle( this.title );	
	this.titleService.setTitle(this.title);
	let page = this.route.snapshot.params['page'];
	if( typeof page !== "undefined" ) this.page = page;
	this.listAllParcel();
	this.validateaddParcelForm();
  }
  
  setPage(event:any){
    this.page = this.current_page = event.page;
    this.listAllParcel();
  }
  
  validateaddParcelForm():void{
	  this.addParcelForm = this.formBuilder.group({
		 donor_id: ['', [Validators.required]],
	  });
  }
  
  listAllParcel(page = ''){
	$('#loader').show();
	if(page!== ''){
		this.page = 0;
	}
    this.parcelsService.listParcel(this.searchTerm, this.page)
      .subscribe((res)=>{
        this.response = res;
        this.parcels = this.response.data;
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
  editParcel(id: number){
    this.router.navigate(['./admin/parcels/edit', id]);
  }
  
  deleteParcel(id: number){
    if( window.confirm("Are you sure you want to delete this parcel?") ){
		$('#loader').show();
		this.parcelsService.deleteParcel(id).subscribe(
			result => {
			  if( result.success ){
				_notificaiton("success", result.message);
				this.listAllParcel();
			  }else{
				  _notificaiton("error", result.message);
			  }
			  $('#loader').hide(); 
			}
		);
	}
  }  

viewRecord(id: number){
	$('#loader').show();
	this.record_detail = [];
	this.parcelsService.editParcel(id).subscribe(
		result => {
			this.record_detail = result;
			$("#ViewDetailModal").modal('show');
			$('#loader').hide(); 
		}
	);
}  
  
calculateStock(id: number, index:number){
	$('#loader').show();
	this.parcelsService.getStock(id).subscribe(
		result => {
			if(result.success == true){
				this.parcels[index].stock = true;
				this.parcels[index].stock_quantity = result.parcel_stock;
			} else {
				_notificaiton("error", result.message);
			}
			$('#loader').hide(); 
		}
	);
}
}