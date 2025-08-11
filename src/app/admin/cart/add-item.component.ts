// import { Component, OnInit, Renderer2, ElementRef } from '@angular/core';
// import { Title } from '@angular/platform-browser';
// // import { FormBuilder, Validators, FormGroup } from '@angular/forms';
// import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
// import { ActivatedRoute, Router } from '@angular/router';
// import { ReceiversService } from './receivers.service';
// import { HttpErrorResponse } from '@angular/common/http';
// import { Select2OptionData } from 'ng2-select2';
// import { AuthenticationService } from '../../authentication/authentication.service';
// import { Receivers } from './receivers';
// import { ukTelephoneValidator, ukPostcodeValidator } from '../../shared/custom-validators';
// import { ReferrersService } from '../referrers/referrers.service';
// import { isInteger } from '@ng-bootstrap/ng-bootstrap/util/util';
// declare function _notificaiton(status, message): any;
// declare function table_responsive(): any;
// declare function remove_receiver_fields(fields): any;
// declare function formatDate(date, format): any;
// declare var $;

import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthenticationService } from '../../authentication/authentication.service';
import { DonationParcelsService } from './donation-parcels.service';
import { Select2OptionData } from 'ng2-select2';
// import { Donations } from './donation-parcels';
declare function _notificaiton(status, message): any;
declare function formatDate(date, format): any;
declare function table_responsive(): any;
declare function calculate_weight(weight, unit, quantity): any;
declare var $;


@Component({
    selector: 'app-list-receiver',
    templateUrl: './add-item.component.html',
    styleUrls: ['./add-item.component.css']
})
export class CartAddItemComponent implements OnInit {
    title = 'Add item';
	donationForm: FormGroup;
	addDonationItemForm: FormGroup;
	addItemForm: FormGroup;
	bagQtyError: boolean = false;
	itemdata: any;
	limited_category_id: any;
	maxLimit: any;
	limited_category_title: any;
    monthly_restrication:any
    reciver_check_id: any;
    reciver_id: any;
    selecte_cat_id: any;
	stockManagement: boolean = true;
	predefinedParcelForm: FormGroup;
	donationStatusForm: FormGroup;
	error: boolean = false;
	bag_qty: number = 1;
	error_message: string = "";
	parcel_text: string = "";
    response: any = [];
    green_category: any = [];
	show_all_categories: any = [];
	receivers: Array<Select2OptionData>;
	individual_receivers: Array<Select2OptionData>;
	categories: Array<Select2OptionData>;
	parcels: Array<Select2OptionData>;
	items: Array<Select2OptionData>;
	is_receiver_organization: boolean = false;
	public startValueReceiver: string = '';
	public startValueIndividualReceiver: any = [];
	public startValueCategory: string = '';
	public startValueItem: string = '';
	selectedParcelTexts: string[] = [];
	public startValueParcel: string = '';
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
	units: [];
	item_detail: any;
	donated_items: any = [];
	receiver_detail: any = [];
	receiver_check_detail: any = [];
	currentItemAdded: any = [];


	parcel_name: any = [];
   
      
      cartItems = [
        { name: 'Bread(Free)', qty: 1 },
        { name: 'Milk(1+1Free)', qty: 1 },
        { name: 'Oil(Max Quota 03 in month)', qty: 1 },
        { name: 'Butter(Free)', qty: 1 },
        { name: 'Tinned Meat(Max Quota filled)', qty: 0, limitReached: true }
      ];

      
constructor(private route: ActivatedRoute, private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder: FormBuilder, private donationService: DonationParcelsService) { }
    ngOnInit() {
        this.selecte_cat_id = '';
        let id = this.route.snapshot.params['id'];
        let check_id = this.route.snapshot.params['checkin_id'];
        this.reciver_check_id = check_id;
        //this.categories = [];
        //this.show_all_categories = [];
        this.currentItemAdded = [];
        

        $('#loader').show();
      
        console.log("this.reciver_check_id:"+this.reciver_check_id);

		this.title = this.authService.generatePageTitle(this.title);
		this.titleService.setTitle(this.title);
		this.validateDonationForm();
		this.validateAddDonationParcelItemForm();
		this.validateAddItemForm();
		this.validatePredefinedParcelForm();
		this.validateDonationStatusForm();
		if (id !== undefined) this.startValueReceiver = id;
		this.donationService.getReceiver(id).subscribe(
			data => {
				this.receiver_detail = data;
				var type = 'collection';
				var status = 0;
				if (this.receiver_detail.delivery_required == 1) {
					type = 'delivery';
				}
                this.reciver_id = this.receiver_detail.id;
				this.donationForm.patchValue({
					type: type,
					status: status,
					receiver_id: id,
				});
				if (this.receiver_detail.receiver_type == 2) {
					this.is_receiver_organization = true;
					this.donationForm.patchValue({ individual_receivers: this.receiver_detail.individual_receivers.split(',').map(Number) });
					this.startValueIndividualReceiver = this.receiver_detail.individual_receivers.split(',').map(Number);
				}
				this.donationService.listReceivers().subscribe(
					data => {
						this.receivers = data.all_receivers;
						this.individual_receivers = data.receiver;
					}
				);
			}
		);

		this.donationService.getAllParcels().subscribe(
			data => {
				this.parcels = data;
			}
		);

		// this.donationService.listItems().subscribe(
		// 	data => {
		// 		this.items = data;
        //         console.log('item:'+this.items);
		// 	}
		// );
        
        // this.donationService.listCategories(0).subscribe(
		// 	data => {
        //         this.categories = data;
		// 	}
        // );
        
		this.donationService.listAllCategories(0).subscribe(
			data => {
                this.show_all_categories = data;
			}
		);

		this.donationService.listUnits().subscribe(
			data => {
				this.units = data;
				$('#loader').hide();
			}
		);

		table_responsive();
    
    }
   
    processParent($event) {
            if ($event[0] == 'items') {
                this.items = $event[1];
                //console.log( this.items );
            } else if ($event[0] == 'patchItems') {
                this.addDonationItemForm.patchValue($event[1]);
            } else if ($event[0] == 'item_detail') {
                this.item_detail = $event[1];
                console.log(this.item_detail);
                this.addDonationItemForm.patchValue({ quantity: 1 });
            } else if ($event[0] == 'startValueItem') {
                this.startValueItem = $event[1];
            }
        }
    
        get fbc() { return this.addDonationItemForm.controls; }
    
        validateDonationForm(): void {
            this.donationForm = this.formBuilder.group({
                type: ['', [Validators.required]],
                status: ['', [Validators.required]],
                receiver_id: ['', [Validators.required]],
                checkin_id: ['', [Validators.required]],
                individual_receivers: ['']
            });
        }
    
        validatePredefinedParcelForm(): void {
            this.predefinedParcelForm = this.formBuilder.group({
                parcel_id: ['', [Validators.required]]
            });
        }
        validateAddItemForm(): void {
            this.addItemForm = this.formBuilder.group({
                item_name: ['', [Validators.required]],
                category_id: ['', [Validators.required]],
                barcode: ['', [Validators.required]],
                unit_id: ['', [Validators.required]],
                measuring_value: ['', [Validators.required]],
                description: ['', [Validators.required]]
            });
        }
        validateAddDonationParcelItemForm(): void {
            this.addDonationItemForm = this.formBuilder.group({
                id: ['', [Validators.required]],
                item_name: [''],
                barcode: [''],
                unit_id: [''],
                measuring_value: [''],
                quantity: ['1', [Validators.required, Validators.min(1)]],
                item_index: [''],
            });
        }
        validateDonationStatusForm(): void {
            this.donationStatusForm = this.formBuilder.group({
                delivered_by: ['', [Validators.required]],
                received_by: [''],
                delivery_date: ['', [Validators.required]],
                comments: [''],
            });
    }
    /* go_back */
    go_back(cat: any) {
        this.show_all_categories = [];
        this.items = [];
        this.selecte_cat_id = cat;
           //console.log("CATS::"+cat);
        $('#loader').show();
        this.donationService.listAllCategories(cat).subscribe(
        //this.donationService.listCategories(cat).subscribe(
            data => {                
                this.show_all_categories = data;
			}
		);
    //         this.donationService.listItemsByCategoryId(0).subscribe(
    //             res => {
    //                 this.items = res;
    //                 this.categories = [];
    //  //console.log("IITTEEMMSSS:"+JSON.stringify(res));  
    //             },
    //             err => {
    //                 this.error = true;
    //                 $('#loader').hide();
    //                 if (err.status == 422) {
    //                     _notificaiton("error", err.error);
    //                 } else {
    //                     _notificaiton("error", err.statusText);
    //                 }
    //             }
    //         );
            $('#loader').hide();
    }
    /* Get products in selected category */
    selectCategoryProducts(cat: any, maxa_limit:any,cattitle:any) {
        this.selecte_cat_id = cat;
        this.maxLimit = maxa_limit;
        this.limited_category_title = cattitle;
            //console.log("CATS::"+cat);
            $('#loader').show();
            this.donationService.listItemsByCategoryId(cat).subscribe(
                res => {                    
                    this.items = res;
                    //this.items.push("maxlimit:"this.maxLimit); 
                    this.categories = [];
                    this.show_all_categories = [];
                },
                err => {
                    this.error = true;
                    $('#loader').hide();
                    if (err.status == 422) {
                        _notificaiton("error", err.error);
                    } else {
                        _notificaiton("error", err.statusText);
                    }
                }
            );
            $('#loader').hide();
    }
    
    selectItem(item: any, catid: any,monthlyRestrication:any) {
        // return false;
        this.currentItemAdded = item;
        this.categories = [];
            console.log("ITmID"+item+ "Catid: "+catid+ "MAxlimit:"+this.maxLimit+ "TITLE:" +this.limited_category_title);
            console.log("monthly_restrication"+monthlyRestrication);
            

        this.donationService.checkitemParcel(this.reciver_id, item).subscribe(
                response => {
                    if (response.success) {
                        $('#loader').hide();
                        this.error = false;
                    
                    } else {
                        this.error = true;
                        var message = '';
                     
                        _notificaiton("error", message);
                        return false;
                    }
                    $('#loader').hide();
                },
                err => {
                    this.error = true;
                    $('#loader').hide();
                    if (err instanceof HttpErrorResponse) {
                        if (err.status == 422) {
                            _notificaiton("error", err.error);
                        } else {
                            _notificaiton("error", err.statusText);
                        }
                        return false;
                    }
                });
            this.monthly_restrication = monthlyRestrication;
        $('#loader').show();
        this.limited_category_id = catid;
        var values = this.addDonationItemForm.value;

            values.item_index = '';
            values.item_name = item.item_name;
            values.id = item.id;
            values.measuring_value = item.measuring_value;
            values.max_quantity_allowed = this.maxLimit;
            values.limited_category_id = this.limited_category_id;
            values.limited_category_title = this.limited_category_title;
            values.monthly_restrication = this.monthly_restrication;
           
            var donated_items = this.donated_items;
        var cnt = 0;        
        /* If category is green then only same item can be added only once */
        this.green_category = this.green_category || []; // Ensure it's initialized
        if (this.limited_category_title === 'Green') {
            //alert(this.limited_category_title + item.id);
            // Only push if the catid is not already in the array
            if (!this.green_category.includes(item.id)) {
                this.green_category.push(item.id);
                if (values.item_index !== '' && values.item_index !== null) {
                    donated_items.splice(values.item_index, 1);
                }
                $.map(donated_items, function (item, i) {
                    if (item.id == values.id) {
                        cnt++;
                        donated_items[i].quantity = parseInt(donated_items[i].quantity) + parseInt(values.quantity);
                    }
                });
                if (cnt == 0) {
                    donated_items.unshift(values);
                }
            }
            /* End green category code block */
        } else { 
             if (values.item_index !== '' && values.item_index !== null) {
                donated_items.splice(values.item_index, 1);
            }
            $.map(donated_items, function (item, i) {
                if (item.id == values.id) {
                    cnt++;
                    donated_items[i].quantity = parseInt(donated_items[i].quantity) + parseInt(values.quantity);
                }
            });
            if (cnt == 0) {
                donated_items.unshift(values);
            }
        }
        

           
            //console.log(values.quantity + " : " + catid);
            this.donated_items = donated_items;
            $("#DetailBtn").attr('disabled', 'disabled');
            
            this.resetAllItemForms()
            table_responsive();
            setTimeout(function () {
                $(".table-responsive tr.item-" + values.id).addClass('highlite');
            }, 10);
    
            setTimeout(function () {
                $(".table-responsive tr.item-" + values.id).removeClass('highlite');
            }, 500);
    
            $("#SubmitBtn").html('Add Item');
            $('#loader').hide();
    }


    isGreenItemLocked(itemId: any): boolean {
      return this.limited_category_title === 'Green' && this.green_category.includes(itemId);
    }
    check_max_limit(event, catid: any,item_id:any) {
        let item = this.currentItemAdded;
        this.categories = [];
        //  console.log("ITmID"+event.value+ "Catid: "+catid+ "MAxlimit:"+this.maxLimit+ "TITLE:" +this.limited_category_title);
        console.log("ITmID"+item_id);
       
        $('#loader').show();
        this.limited_category_id = catid;
        var values = this.addDonationItemForm.value;

         values.item_index = '';
         values.item_name = item.item_name;
         values.id = item_id;//item.id;
         values.measuring_value = item.measuring_value;
         values.max_quantity_allowed = this.maxLimit;
         values.limited_category_id = this.limited_category_id;
         values.limited_category_title = this.limited_category_title;
        
         var donated_items = this.donated_items;
        var cnt = 0;
        /* If category is green then only same item can be added only once */
        //this.green_category = this.green_category || []; // Ensure it's initialized
        console.log("limited_category_title: "+this.limited_category_title);
        // if (this.limited_category_title === 'Green') {
            //alert(this.limited_category_title + item.id);
            // Only push if the catid is not already in the array
            // if (!this.green_category.includes(item.id)) {
                //     this.green_category.push(item.id);
            //     if (values.item_index !== '' && values.item_index !== null) {
            //         donated_items.splice(values.item_index, 1);
            //     }
            //     $.map(donated_items, function (item, i) {
            //         if (item.id == values.id) {
            //             cnt++;
            //             donated_items[i].quantity = parseInt(donated_items[i].quantity) + parseInt(values.quantity);
            //         }
            //     });
            //     if (cnt == 0) {
            //         donated_items.unshift(values);
            //     }
            // }
            /* End green category code block */
        // } else { 
            console.log("Else Block");

            // if (values.item_index !== '' && values.item_index !== null) {
            //     donated_items.splice(values.item_index, 1);
            // }
            // $.map(donated_items, function (item, i) {
            //     if (item.id == values.id) {
            //         cnt++;
            //         donated_items[i].quantity = parseInt(donated_items[i].quantity) + parseInt(values.quantity);
            //     }
            // });
            
            // if (cnt == 0 || event.target.value < 0) {
            //     donated_items.unshift(values);
            // }
        // }
         
         this.donated_items = donated_items;
         console.log(JSON.stringify(this.donated_items )+ values.quantity + " : " + catid);
         
         
         this.resetAllItemForms()
         table_responsive();
         setTimeout(function () {
             $(".table-responsive tr.item-" + values.id).addClass('highlite');
         }, 10);
 
         setTimeout(function () {
             $(".table-responsive tr.item-" + values.id).removeClass('highlite');
         }, 500);
 
         $('#loader').hide();
 }

        increaseQty(index: number) {
            const control = this.donationForm.get('quantity_' + index);
            if (control) {
              control.setValue((control.value || 0) + 1);
            }
          }
          
          decreaseQty(index: number) {
            const control = this.donationForm.get('quantity_' + index);
            if (control && control.value > 0) {
              control.setValue(control.value - 1);
            }
          }
    
        addDonationItem() {
            $('#loader').show();
            var values = this.addDonationItemForm.value;
            //console.log(values);
            var donated_items = this.donated_items;
            var cnt = 0;
            if (values.item_index !== '' && values.item_index !== null) {
                donated_items.splice(values.item_index, 1);
            }
            $.map(donated_items, function (item, i) {
                if (item.id == values.id) {
                    cnt++;
                    donated_items[i].quantity = parseInt(donated_items[i].quantity) + parseInt(values.quantity);
                }
            });
            if (cnt == 0) {
                donated_items.unshift(values);
            }
            this.donated_items = donated_items;
            $("#DetailBtn").attr('disabled', 'disabled');
            this.resetAllItemForms()
            table_responsive();
            setTimeout(function () {
                $(".table-responsive tr.item-" + values.id).addClass('highlite');
            }, 10);
    
            setTimeout(function () {
                $(".table-responsive tr.item-" + values.id).removeClass('highlite');
            }, 500);
    
            $("#SubmitBtn").html('Add Item');
            $('#loader').hide();
        }
    
        addItem(addItemForm: any) {
            if (this.addItemForm.invalid) { return; }
            $('#loader').show();
            const formData = new FormData();
            var values = this.addItemForm.value;
            Object.entries(values).forEach(
                ([key, value]: any[]) => {
                    // (key+" => "+value);
                    formData.set(key, value);
                }
            );
            this.donationService.addItem(formData).subscribe(
                res => {
                    this.response = res;
                    if (this.response.success) {
                        this.error = false;
                        this.donationService.listItems().subscribe(
                            data => {
                                this.items = data;
                                //this.items.unshift({id: '', text: "---Please select---"});
                            }
                        );
                        this.addDonationItemForm.patchValue({
                            id: this.response.id,
                            barcode: values.barcode,
                            item_name: values.item_name,
                            unit_id: values.unit_id,
                            measuring_value: values.measuring_value,
                        });
                        this.startValueItem = this.response.id;
                        _notificaiton("success", 'Item added successfully');
                    } else {
                        this.error = true;
                        _notificaiton("error", this.response.message);
                    }
                    $('#loader').hide();
                },
                err => {
                    this.error = true;
                    $('#loader').hide();
                    if (err.status == 422) {
                        _notificaiton("error", err.error);
                    } else {
                        _notificaiton("error", err.statusText);
                    }
                }
            );
        }
    
        addParcel(predefinedParcelForm: any) {
            if (this.predefinedParcelForm.invalid) { return; }
            $('#loader').show();
            var parcel_id = this.predefinedParcelForm.value.parcel_id;
            // const parcel_name = this.parcel_text;
            // debugger;
            this.donationService.getParcel(parcel_id).subscribe(
                res => {
                    var items = res.items
                    var donated_items = this.donated_items;
                    var new_item_array: any = [];
    
                    // Selected Parcels names
                    this.parcel_name.push(res.title);
    
                    if (items.length > 0) {
                        $.map(items, function (values, index) {
                            var cnt = 0;
                            if (donated_items.length > 0 && donated_items[0] != 'undefined') {
                                //console.log(values);
                                $.map(donated_items, function (item, i) {
                                    if (item.id == values.id) {
                                        cnt++;
                                        donated_items[i].quantity = parseInt(donated_items[i].quantity) + parseInt(values.pivot.quantity);
                                    }
                                });
                            }
                            if (cnt == 0) {
                                new_item_array = { 'id': values.id, 'barcode': values.barcode, 'item_name': values.item_name, 'quantity': values.pivot.quantity, 'unit_id': values.unit_id, 'measuring_value': values.measuring_value };
                                donated_items.push(new_item_array);
                            }
                        });
                    }
                    this.donated_items = donated_items;
                    this.predefinedParcelForm.reset();
                    this.startValueParcel = '';
                    table_responsive();
                    $('#loader').hide();
                },
                err => {
                    this.error = true;
                    $('#loader').hide();
                    if (err.status == 422) {
                        _notificaiton("error", err.error);
                    } else {
                        _notificaiton("error", err.statusText);
                    }
                }
            );
        }
    
        ViewItemDetail() {
            $("#ModalHeading").html('Update Item');
            if (this.fbc.id.value != '') {
                this.itemdata = '';
                let event: any = [];
                event.target = [];
                event.target.value = this.fbc.id.value;
                this.loadItemDetails(event, 'id', true);
            }
        }
    
        editDonationItem(id: number) {
            $('#loader').show();
            $("#custom_parcel_type").trigger('click');
            var edit_array = this.donated_items[id];
            edit_array.item_index = id;
            this.addDonationItemForm.patchValue(edit_array);
            this.startValueItem = edit_array.id;
            this.donationService.getItem(edit_array.id, 'id', false).subscribe(
                data => {
                    this.item_detail = data;
                    this.startValueCategory = data.category_id;
                    $('#loader').hide();
                });
            $("#SubmitBtn").html('Update Item');
        }
    
        resetItemForm() {
            $("#ModalHeading").html('Add New Item');
            this.addItemForm.reset();
            this.startValueCategory = "";
        }
    
        resetAllItemForms() {
            this.itemdata = [];
            this.addItemForm.reset();
            this.addDonationItemForm.reset();
            this.addDonationItemForm.patchValue({ quantity: '1' });
            this.startValueCategory = "";
            this.startValueItem = "";
            $("#ModalHeading").html('Add New Item');
            $("#SubmitBtn").html('Add Item');
        }
    
        DeleteDonationItem(id) {
            this.donated_items.splice(id, 1);
            this.resetAllItemForms();
        }
    
        parcelType(type) {
            if (type == '1') {
                $("#predefinedParcelForm").show();
                $("#customParcelForm").hide();
            } else {
                $("#predefinedParcelForm").hide();
                $("#customParcelForm").show();
            }
        }
    
        changeReceiver(event) {
            let id = event.value;
            if (id != this.startValueReceiver) {
                this.startValueReceiver = id;
                this.redirectTo('./admin/donation-parcels/add/' + id);
            }
        }
        changeIndividualReceiver(event) {
            this.donationForm.patchValue({ individual_receivers: event.value });
        }
    
        redirectTo(uri: string) {
            this.router.navigateByUrl('/', { skipLocationChange: true }).then(() =>
                this.router.navigate([uri]));
        }
    
        public ItemselectedValue(e: any, name: any, form: any): void {
            form.patchValue({ id: e.value });
            form.patchValue({ name: (e.value != '') ? e.data[0].text : '' });
            e.target = [];
            e.target.value = e.value;
            if (e.value !== this.startValueItem) {
                this.startValueItem = e.value;
                this.loadItemDetails(e, 'id', false);
            }
        }
    
    
        loadItemDetails(event, type, patch = false) {
            //console.log("here");
            if (this.addDonationItemForm.value.quantity < 1) {
                this.addDonationItemForm.patchValue({ quantity: 1 });
            }
            let barcode: string = event.target.value;
            if (barcode != '') {
                $('#loader').show();
                this.donationService.getItem(event.target.value, type, patch).subscribe(
                    data => {
                        this.item_detail = data;
                        if ($.isEmptyObject(data)) {
                            this.addDonationItemForm.patchValue({ id: '' });
                            this.resetItemForm();
                            this.startValueItem = "";
                            if (type == 'barcode') {
                                $('#loader').hide();
                                if (window.confirm("No product found against barcode #" + barcode + " Do you want to add?")) {
                                    this.itemdata = { 'barcode': barcode };
                                    $("#AddItemModal").modal('show');
                                }
                            }
                        } else {
    
                            if (patch) {
                                this.itemdata = data;
                            } else {
                                $("#ModalHeading").html('Add New Item');
                                if (data.master == true) {
                                    if (type == 'barcode') {
                                        if (window.confirm("No product found against barcode #" + barcode + " Do you want to add?")) {
                                            let response = data;
                                            response.id = "";
                                            this.itemdata = response;
                                            $("#AddItemModal").modal('show');
                                        }
                                    }
                                } else {
                                    this.addDonationItemForm.patchValue(data);
                                    if (type != 'barcode') {
                                        $('#SubmitBtn').focus();
                                    }
                                    this.startValueItem = data.id;
    
                                }
                                this.startValueCategory = data.category_id;
                            }
                            $("#SubmitBtn").focus();
                            if (type == 'barcode') this.addDonationItem();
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
            this.donationService.printDonationInvoice(id).subscribe(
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
    
        DonationStatus() {
            if ((this.donationForm.value.status == '1' || this.donationForm.value.status == '2') && this.donationForm.value.type == 'delivery') {
                $("#DonationStatusModal").modal('show');
            }
        }
        cancelStatus() {
            this.donationForm.patchValue({ status: '0' });
        }
        DonationStatusDetails() {
            if (this.donationStatusForm.invalid) { return; }
            $("#DonationStatusModal").modal('hide');
        }
    
        addDonationParcel(print: boolean = false) {
            if (this.donated_items.length == 0) { return; };
            if (this.bag_qty <= 0) {
                // Set the bagQtyError to true to show the error message
                this.bagQtyError = true;
                return;
            }
            this.bagQtyError = false;
            /* Start code */
            console.log("POSTED: " + JSON.stringify(this.donated_items));
            // Create a map to store total quantities by category 
            const categoryTotals: { [key: number]: number } = {};
            const maxLimits: { [key: number]: number } = {};
            const categoryTitles: { [key: number]: string } = {};

            let loop = 1;
            this.donated_items.forEach(item => {
                console.log("item.quantity"+item.quantity);
                const categoryId = item.limited_category_id;
                const categoryTitle = item.limited_category_title;
                const itemName = item.item_name;
                const monthlyRestriction = parseInt(item.monthly_restrication, 10);
                const quantity = parseInt(item.quantity, 10);
                const maxAllowed = parseInt(item.max_quantity_allowed, 10);
                console.log("itemData: "+ JSON.stringify(item));

                console.log("ItemQuantityAdd: "+item.quantity);
                console.log("monthlyRestriction: "+monthlyRestriction);

                const totalQuantity = $(`.table-responsive tr.item-${item.id} input[type=number]`).val();
                console.log("totalQuantity: "+totalQuantity);
                item.quantity = totalQuantity;

                if (totalQuantity > maxAllowed) {
                    const message = `❌ You cannot add more than ${maxAllowed} items in category "${categoryTitle}.`;
                    console.error(message);
                    _notificaiton("error", message); // Replace with your notification logic
                    loop = 2;
                    return false;
                    // break;
                }

                if(monthlyRestriction == 1){

                    if(totalQuantity > monthlyRestriction){

                        const message = `${itemName} is limited to a quantity of ${monthlyRestriction}.`;
                        console.error(message);
                        _notificaiton("error", message); // Replace with your notification logic
                        loop = 2;
                        return false;

                    }
                }

                
            // Skip if no limit
            if (maxAllowed <= 0) return;

            // Initialize category tracking
            if (!categoryTotals[categoryId]) {
                categoryTotals[categoryId] = 0;
                maxLimits[categoryId] = maxAllowed;
                categoryTitles[categoryId] = categoryTitle;
            }

            // Sum quantities
            categoryTotals[categoryId] += quantity;
            
        });
        if(loop == 2){

            console.log("Loop End");
             return false;
        }
            // Check if any category exceeds the limit
            // for (const catId in categoryTotals) {
            // const totalQty = categoryTotals[catId];
            // const limit = maxLimits[catId];
            // const title = categoryTitles[catId];

            //     if (totalQty > limit) {
            //         const message = `❌ You cannot add more than ${limit} items in category "${title}". You've added ${totalQty}.`;
            //         console.error(message);
            //         _notificaiton("error", message); // Replace with your notification logic
            //         return false;
            //     }
            // }

            // return false;
            //return false;
//return true; // If all checks passed           
            /* End code */
            $('#loader').show();
            let data: any = [];
            data.items = this.donated_items;
            var weight = 0;
            $.each(data.items, function (index, item) {
                weight += calculate_weight(item.measuring_value, item.unit_id, item.quantity);
                // const totalQuantity = $(`.table-responsive tr.item-${item.id} input[type=number]`).val();
                // data.items[item.id]. =
            });
            data.total_weight = weight.toFixed(2);
            data.receiver_id = this.route.snapshot.params['id'];
            data.checkin_id = this.route.snapshot.params['checkin_id'];
            data.type = this.donationForm.value.type;
            data.individual_receivers = this.donationForm.value.individual_receivers;
            data.status = this.donationForm.value.status;
            data.delivered_by = this.donationStatusForm.value.delivered_by;
            data.received_by = this.donationStatusForm.value.received_by;
            data.comments = this.donationStatusForm.value.comments;
            data.delivery_date = formatDate(this.donationStatusForm.value.delivery_date, 'ymd');
            data.created_by = this.authService.getUserFullname();
            data.bag_qty = 1;
            data.parcel_name = this.selectedParcelTexts;
            if (this.bag_qty > 0) {
                data.bag_qty = this.bag_qty;
            }
            console.log("Quantity: "+ this.bag_qty);
            var schedule_id = this.route.snapshot.queryParams['schedule'];
            var schedule_date = this.route.snapshot.queryParams['date'];
            if (schedule_id) {
                data.schedule_id = schedule_id;
            }
            data = Object.assign({}, data);
            $("#BagQtyModal").modal('hide');
            //   debugger;
            this.donationService.addDonationItem(data).subscribe(
                response => {
                    if (response.success) {
                        $('#loader').hide();
                        this.error = false;
                        if (print == true) {
                            this.printReceipt(response.parcel_receiver_id);
                        }
                        _notificaiton("success", response.message);
                        if (schedule_id && schedule_date) {
                            this.router.navigate(['/admin/delivery-schedule'], { queryParams: { date: schedule_date } });
                        } else {
                            this.router.navigate(['/admin/donation-parcels']);
                        }
                    } else {
                        this.error = true;
                        var message = '';
                        var donated_items = this.donated_items;
                        $.each(response.items, function (index, value) {
                            if (parseInt(value.total_stock) > 0) {
                                message += value.item_name + ' has only ' + value.total_stock + ' items left in stock<br>';
                                donated_items.map((item, i) => {
                                    if (item.id == value.id) {
                                        donated_items[i].quantity = parseInt(value.total_stock);
                                    }
                                });
                            } else {
                                message += value.item_name + ' is out of stock<br>';
                                donated_items.map((item, i) => {
                                    if (item.id == value.id) {
                                        donated_items.splice(i, 1);
                                    }
                                });
    
                            }
                        });
                        this.donated_items = donated_items;
                        //console.log(this.donated_items);
                        _notificaiton("error", message);
                    }
                    $('#loader').hide();
                },
                err => {
                    this.error = true;
                    $('#loader').hide();
                    if (err instanceof HttpErrorResponse) {
                        if (err.status == 422) {
                            _notificaiton("error", err.error);
                        } else {
                            _notificaiton("error", err.statusText);
                        }
                    }
                });
    
        }
    
    
        public selectedValue(e: any, name: string, form: any): void {
            // debugger;
            const selectedParcelValue = +e.value; // Convert to a number
            const selectedParcel: any = this.parcels.find(parcel => +parcel.id === selectedParcelValue); // Convert parcel.id to a number
    
            if (selectedParcelValue !== 0) {
                if (selectedParcel) {
                    const selectedParcelText = selectedParcel.text;
                    console.log('Selected Parcel Text:', selectedParcelText);
    
                    if (!this.selectedParcelTexts) {
                        this.selectedParcelTexts = [];
                    }
                    this.selectedParcelTexts.push(selectedParcelText);
    
    
                    form.patchValue({ [name]: selectedParcelValue });
    
                }
            }
    
            // You can remove this line if it's not necessary for your specific requirements.
            // form.patchValue({ [name]: selectedParcelValue });
        }
    
    
    
        // public selectedValue(e: any, name: string, form: any): void {
        // 	// if (name === 'parcel_id') {
        // 	  // Get the selected parcel's text from the 'parcels' array using the selected value
        // 	  const selectedParcelValue = e.value;
        // 	  const selectedParcel: any = this.parcels.find(parcel => parcel.id === selectedParcelValue);
    
        // 	  if (selectedParcel) {
        // 		const parcel_text = selectedParcel.parcel_name;
        // 		debugger;
        // 		console.log('Selected Parcel Text:', parcel_text);
    
        // 		// Update the form control's value with the selected value
        // 		form.patchValue({ [name]: selectedParcelValue });
    
        // 		// Now, you can use the 'parcel_text' as needed in your code.
        // 	  }
        // 	// }
        //   }
}