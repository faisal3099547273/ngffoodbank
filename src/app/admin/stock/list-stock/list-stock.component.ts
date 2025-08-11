import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { StockService } from '../stock.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-list-stock',
  templateUrl: './list-stock.component.html',
  styleUrls: ['./list-stock.component.css']
})

export class ListStockComponent implements OnInit {
  
  title = 'Stock Management';
  addStockForm: FormGroup;
  stocks: any = [];
  record_detail: any = [];
  private page:number = 0;
  private current_page:number;
  private total_item:number;
  private item_per_page:number;
  private from_page:number;
  private to_page:number;
  searchTerm: string;
  response: any;

  constructor( private titleService: Title, private route: ActivatedRoute, private router: Router, private authService: AuthenticationService, private stockService:StockService, private formBuilder:FormBuilder) { }
	
  ngOnInit() {
	$('#loader').show();
	this.title = this.authService.generatePageTitle( this.title );
	this.titleService.setTitle(this.title);
	if( typeof this.stockService.page !== "undefined" ) this.current_page = this.page = this.stockService.page;
	let page = this.route.snapshot.params['page'];
	if( typeof page !== "undefined" ) this.page = page;
	this.listAllStock();
  }
  
  setPage(event:any){
    this.page = this.current_page = event.page;
    this.listAllStock();
  }
   getTotalItems(items){
	  var total_items = 0;
	  Object.entries(items).forEach(
		([key, value]: any[]) => {
		  total_items += value.pivot.stock_quantity;
		}
	  );
	  if(total_items > 1){
		  return total_items+" items";
	  }else{
		  return total_items+" item";
	  }
  } 
  listAllStock(page = ''){
	$('#loader').show();
	if(page!== ''){
		this.page = 0;
	}
    this.stockService.listStock(this.searchTerm, this.page)
      .subscribe((res)=>{
        this.response = res;
        this.stocks = this.response.data;
		console.log(this.stocks);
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
  
  editStock(id: number){
    this.stockService.page = this.current_page;
    this.router.navigate(['./admin/stock/edit', id]);
  }
  
  addStock(){
	this.router.navigate(['./admin/stock/add']);
  }
  
  deleteStock(id: number){
    if( window.confirm("Are you sure you want to delete this stock?") ){
		let delete_stock = window.confirm("Are you sure you want to decrease the total stock count for items deleted in this purchase?")?1:0;
		$('#loader').show();
		this.stockService.deleteStock(id, delete_stock).subscribe(
			result => {
			  if( result.success ){
				_notificaiton("success", result.message);
				this.listAllStock();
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
	this.stockService.printStockInvoice(id).subscribe(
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
	this.stockService.editStock(id).subscribe(
		result => {
			this.record_detail = result;
			$("#ViewDetailModal").modal('show');
			$('#loader').hide(); 
		}
	);
} 

}