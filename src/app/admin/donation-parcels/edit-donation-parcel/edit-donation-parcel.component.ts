import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { DonationParcelsService } from '../donation-parcels.service';
import { Select2OptionData } from 'ng2-select2';
import { Donations } from '../donation-parcels';
import { JwtHelperService } from "@auth0/angular-jwt";
declare function _notificaiton(status, message): any;
declare function formatDate(date, format): any;
declare function table_responsive(): any;
declare function calculate_weight(weight, unit, quantity): any;
declare var $;

@Component({
	selector: 'app-edit-donation-parcel',
	templateUrl: './edit-donation-parcel.component.html',
	styleUrls: ['./edit-donation-parcel.component.css']
})
export class EditDonationParcelComponent implements OnInit {
	title = 'Update Donation';
	donationForm: FormGroup;
	itemdata: any;
	stockManagement: boolean = true;
	addDonationItemForm: FormGroup;
	donationStatusForm: FormGroup;
	addItemForm: FormGroup;
	predefinedParcelForm: FormGroup;
	bag_qty: number = 1;
	error: boolean = false;
	error_message: string = "";
	response: any = [];
	receivers: Array<Select2OptionData>;
	parcels: Array<Select2OptionData>;
	categories: Array<Select2OptionData>;
	items: Array<Select2OptionData>;
	individual_receivers: Array<Select2OptionData>;
	public options: Select2Options;
	selectedParcelTexts: string[] = [];
	public startValueReceiver: string = '';
	public startValueCategory: string = '';
	public startValueIndividualReceiver: any = [];
	public startValueItem: string = '';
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
	donated_items: any = [];
	donated_items_db = [];
	selected_parcel_name: any = [];
	new_item_array: any = [];
	item_detail: any;
	parcel_added: any;
	receiver_detail: any = [];
	today: any = new Date();
	//donated_items_db = [{'id': '7', 'barcode': '12454','name': 'sdfd','pivot': {'quantity': '2'}}];
	constructor(private route: ActivatedRoute, private titleService: Title, private router: Router, private authService: AuthenticationService, private formBuilder: FormBuilder, private donationService: DonationParcelsService) { }

	ngOnInit() {
		let id = this.route.snapshot.params['id'];

		if (this.authService.getWebSetting('package') == 'Full') {
			this.router.navigate(['./admin/donation-parcels/edit/' + id]);
		}
		if (this.authService.getWebSetting('package') == 'Schedule' || this.authService.getWebSetting('package') == 'Referral') {
			this.router.navigate(['./admin/donation-parcels-v2/edit/' + id]);
		}
		$('#loader').show();
		this.title = this.authService.generatePageTitle(this.title);
		this.titleService.setTitle(this.title);
		this.validateDonationForm();
		this.validateEditDonationParcelItemForm();
		this.validatePredefinedParcelForm();
		this.validateEditItemForm();
		this.validateDonationStatusForm();
		this.donationService.editDonationItem(id).subscribe(
			data => {
				this.receiver_detail = data.receiver;

				//Selected parcels names
				console.log("Parcel Data : "+data.parcel.parcel_name);

				if(data.parcel.parcel_name == null || data.parcel.parcel_name == ''){


					let parcelName = '';
					parcelName = '[" '+ data.parcel.title+'"]';
					this.selected_parcel_name = JSON.parse(parcelName);
				}else{

					this.selected_parcel_name = JSON.parse(data.parcel.parcel_name);
				//    console.log("AAAAAAParcel Data : "+this.selected_parcel_name);


					// this.selected_parcel_name.splice(0, JSON.parse(data.parcel.parcel_name));

				}

				this.donated_items = data.parcel.items;
				this.donated_items_db = data.parcel.items;
				table_responsive();
				this.bag_qty = data.bag_qty;
				this.donationForm.patchValue({
					type: data.type,
					status: data.status,
					individual_receivers: data.individual_receivers.split(',').map(Number)
				});

				let deliveryDate: any = '';
				if (data.delivery_date != '' && data.delivery_date != null) {
					deliveryDate = new Date(data.delivery_date);
					$(".btn-save-delivery").text('Update');
				} else {
					$(".btn-save-delivery").text('Add');
					deliveryDate = this.today;
				}
				let receiverName = (data.received_by != '') ? data.received_by : data.receiver.person.first_name + ' ' + data.receiver.person.last_name;
				let deliveredBy = '';
				if (data.delivered_by != '') {
					deliveredBy = data.delivered_by;
				} else {
					const helper = new JwtHelperService();
					let token = localStorage.getItem('_token');
					const decodedToken = helper.decodeToken(token);
					deliveredBy = decodedToken.first_name;
				}
				this.donationStatusForm.patchValue({
					delivered_by: deliveredBy,
					received_by: receiverName,
					delivery_date: deliveryDate,
					comments: data.comments
				});
				this.startValueIndividualReceiver = data.individual_receivers.split(',').map(Number);
				this.donationService.listReceivers().subscribe(
					data => {
						this.individual_receivers = data.receiver;
					}
				);
			}
		);
		this.donationService.getAllParcels().subscribe(
			data => {
				this.parcels = data;
				//this.parcels.unshift({id: '', text: "---Please select---"});
			}
		);
		this.donationService.listItems().subscribe(
			data => {
				this.items = data;
				//this.items.unshift({id: '', text: "---Please select---"});
			}
		);
		this.donationService.listCategories(0).subscribe(
			data => {
				this.categories = data;
				//this.categories.unshift({id: '', text: "---Select Category---"});
			}
		);
		this.donationService.listUnits().subscribe(
			data => {
				this.units = data;
				$('#loader').hide();
			}
		)
	}

	processParent($event) {
		if ($event[0] == 'items') {
			this.items = $event[1];
		} else if ($event[0] == 'patchItems') {
			this.addDonationItemForm.patchValue($event[1]);
		} else if ($event[0] == 'item_detail') {
			this.item_detail = $event[1];
		} else if ($event[0] == 'startValueItem') {
			this.startValueItem = $event[1];
		}
	}

	get fbc() { return this.addDonationItemForm.controls; }


	validateDonationForm(): void {
		this.donationForm = this.formBuilder.group({
			type: ['', [Validators.required]],
			status: ['', [Validators.required]],
			individual_receivers: ['']
		});
	}
	validatePredefinedParcelForm(): void {
		this.predefinedParcelForm = this.formBuilder.group({
			parcel_id: ['', [Validators.required]]
		});
	}
	validateEditItemForm(): void {
		this.addItemForm = this.formBuilder.group({
			item_name: ['', [Validators.required]],
			category_id: ['', [Validators.required]],
			barcode: ['', [Validators.required]],
			unit_id: ['', [Validators.required]],
			measuring_value: ['', [Validators.required]],
			description: ['', [Validators.required]]
		});
	}

	validateEditDonationParcelItemForm(): void {
		this.addDonationItemForm = this.formBuilder.group({
			id: ['', [Validators.required]],
			item_name: [''],
			barcode: [''],
			quantity: ['1', [Validators.required, Validators.min(1)]],
			unit_id: [''],
			measuring_value: [''],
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

	changeIndividualReceiver(event) {
		this.donationForm.value.individual_receivers = event.value;
	}

	addDonationItem() {
		if (this.addDonationItemForm.invalid) { return; }
		$('#loader').show();
		var values = this.addDonationItemForm.value;
		var donated_items_db = this.donated_items_db;
		var db_qty = 0;
		donated_items_db.map((item, i) => {
			if (item.id == values.id) {
				db_qty = item.pivot.quantity;
			}
		});
		var new_qty = this.item_detail.total_stock + db_qty;
		//console.log(this.donated_items_db);

		values.pivot = {};
		values.pivot.quantity = values.quantity;

		var donated_items = this.donated_items;
		var cnt = 0;
		if (values.item_index !== '' && values.item_index !== null) {
			donated_items.splice(values.item_index, 1);
		}

		$.map(donated_items, function (item, i) {
			if (item.id == values.id) {
				cnt++;
				donated_items[i].pivot.quantity = parseInt(donated_items[i].pivot.quantity) + parseInt(values.pivot.quantity);
			}
		});

		if (cnt == 0) {
			donated_items.unshift(values);
		}
		this.donated_items = donated_items;
		$("#DetailBtn").attr('disabled', 'disabled');
		this.resetAllItemForms()
		/*
		this.addDonationItemForm.reset();
		this.addDonationItemForm.patchValue({quantity: '1'});
		this.startValueItem = "";*/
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
				//console.log(key+" => "+value);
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
					_notificaiton("error", 'Item added successfully');
				} else {
					this.error = true;
					_notificaiton("error", this.response.message);
				}
				$('#loader').hide();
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
		this.addDonationItemForm.patchValue({
			barcode: edit_array.barcode,
			id: edit_array.id,
			quantity: edit_array.pivot.quantity,
			item_name: edit_array.item_name,
			item_index: id,
			unit_id: edit_array.unit_id,
			measuring_value: edit_array.measuring_value,
		});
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
		this.addItemForm.reset();
		this.addDonationItemForm.reset();
		this.addDonationItemForm.patchValue({ quantity: '1' });
		this.startValueCategory = "";
		this.startValueItem = "";
		$("#ModalHeading").html('Add New Item');
		$("#SubmitBtn").html('Add Item');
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

	DeleteDonationItem(id) {
		this.donated_items.splice(id, 1);
		this.resetAllItemForms();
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

	loadItemDetails(event, type, patch = false) {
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

	addParcel(predefinedParcelForm: any) {
		
		if (this.predefinedParcelForm.invalid) { return; }
		$('#loader').show();
		var parcel_id = this.predefinedParcelForm.value.parcel_id;
		console.log("Length: " + this.new_item_array.length);
		if (this.new_item_array.length == 0) {
			
			
			if(this.selected_parcel_name == '' || this.selected_parcel_name == 'null'){
				this.selected_parcel_name = [];
			}else{
				console.log("nnnn: " + this.selected_parcel_name);
				
				this.new_item_array = this.new_item_array.concat(this.selected_parcel_name);
				this.selected_parcel_name.splice(0, this.selected_parcel_name.length);

				
			}
		}
		this.donationService.getParcel(parcel_id).subscribe(
			res => {
				var items = res.items
				var donated_items = this.donated_items;

				// Selected Parcels names
				this.new_item_array.push(res.title);
				const elementCounts = {};
				this.new_item_array.forEach(element => {
					elementCounts[element] = (elementCounts[element] || 0) + 1;
				});
				this.parcel_added = elementCounts;

				if (items.length > 0) {
					$.map(items, function (values, index) {
						var cnt = 0;
						if (donated_items.length > 0 && donated_items[0] != 'undefined') {
							//console.log(values);
							$.map(donated_items, function (item, i) {
								if (item.id == values.id) {
									cnt++;
									donated_items[i].pivot.quantity = parseInt(donated_items[i].pivot.quantity) + parseInt(values.pivot.quantity);
								}
							});
						}
						if (cnt == 0) {
							donated_items.push(values);
						}
					});
				}
				this.donated_items = donated_items;
				this.predefinedParcelForm.reset();
				this.startValueParcel = "";
				table_responsive();
				$('#loader').hide();
			}
		);
	}
	editDonationParcel(print: boolean = false) {
		if (this.donated_items.length == 0) { return; };
		$('#loader').show();
		let data: any = [];
		data.items = this.donated_items;
		var weight = 0;
		$.each(data.items, function (index, item) {
			weight += calculate_weight(item.measuring_value, item.unit_id, item.pivot.quantity);
		});
		data.total_weight = weight.toFixed(2);
		data.print_invoice = print;
		data.type = this.donationForm.value.type;
		data.status = this.donationForm.value.status;
		data.individual_receivers = this.donationForm.value.individual_receivers;
		data.delivered_by = this.donationStatusForm.value.delivered_by;
		data.received_by = this.donationStatusForm.value.received_by;
		data.comments = this.donationStatusForm.value.comments;
		data.delivery_date = formatDate(this.donationStatusForm.value.delivery_date, 'ymd');
		data.bag_qty = 1;
		data.parcel_name = this.selectedParcelTexts;
		if (this.bag_qty > 0) {
			data.bag_qty = this.bag_qty;
		}
		data = Object.assign({}, data);
		let id = this.route.snapshot.params['id'];
		this.donationService.updateDonationItem(id, data).subscribe(
			response => {
				if (response.success) {
					this.error = false;
					if (print == true) {
						this.printReceipt(id);
					}
					_notificaiton("success", response.message);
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
		$("#BagQtyModal").modal('hide');
	}

	//   public selectedValue(e:any, name:any, form:any): void {
	//     form.patchValue({[name] : e.value});
	//   }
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
}