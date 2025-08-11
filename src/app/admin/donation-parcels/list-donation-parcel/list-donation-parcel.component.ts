import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DonationParcelsService } from '../donation-parcels.service';
import { AuthenticationService } from '../../../authentication/authentication.service';
import { Select2OptionData } from 'ng2-select2';
import { JwtHelperService } from "@auth0/angular-jwt";
declare function _notificaiton(status, message): any;
declare function formatDate(date, format): any;
declare function table_responsive(): any;
declare var $;

@Component({
	selector: 'app-list-donation-parcel',
	templateUrl: './list-donation-parcel.component.html',
	styleUrls: ['./list-donation-parcel.component.css']
})
export class ListDonationParcelComponent implements OnInit {
	title = 'Outgoing Donations';
	addDonationForm: FormGroup;
	completeDonationForm: FormGroup;
	parsedParcelNames: string[] = [];
	donationParcels: any = [];
	receive_type = 'Receiver';
	changeDonationForm: FormGroup;
	donation_state: any = '1';
	bag_qty: number = 1;
	locationOptions: any[] = [];
	location_id: number;
	selectedLocationId: number;
	record_id: any = '';
	indevidual_receivers: Array<Select2OptionData>;
	receivers: Array<Select2OptionData>;
	receiver_companies: Array<Select2OptionData>;
	public startValue: string = '';
	private page: number = 0;
	private current_page: number;
	private total_item: number;
	private item_per_page: number;
	private from_page: number;
	private to_page: number;
	searchTerm: string;
	packageCon: string;
	response: any;
	receiver: string;
	receiver_detail: [];
	record_detail: [];
	selected_parcel_name: any = [];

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
	today: any = new Date();

	constructor(private titleService: Title, private route: ActivatedRoute, private router: Router, private donationParcelsService: DonationParcelsService, private formBuilder: FormBuilder, private authService: AuthenticationService) { }

	ngOnInit() {
		if (this.authService.getWebSetting('package') == 'Referral') {
			this.router.navigate(['./admin/donation-parcels']);
		}

		if (this.authService.getWebSetting('package') == 'Full' && this.authService.getWebSetting('schedule_package_type') == 'time') {
			this.router.navigate(['./admin/donation-parcels-v2']);
		}
		//console.log("auth_p_type:"+this.authService.getWebSetting('schedule_package_type') );
		if(this.authService.getWebSetting('package') == 'Schedule' && this.authService.getWebSetting('schedule_package_type') == 'time'){
			this.router.navigate(['./admin/donation-parcels-v2']);
			
		}
		
		this.packageCon = this.authService.getWebSetting('package');
		$('#loader').show();
		this.title = this.authService.generatePageTitle(this.title);
		this.titleService.setTitle(this.title);
		this.receiver = this.route.snapshot.queryParams['receiver'];
		if (this.receiver === undefined) {
			this.receiver = '';
		} else {
			this.donationParcelsService.getReceiver(this.receiver)
				.subscribe((res) => {
					this.receiver_detail = res;
				});
		}
		let page = this.route.snapshot.params['page'];
		if (typeof page !== "undefined") this.page = page;
		this.listAllDonationItem();
		this.donationParcelsService.listReceivers().subscribe(
			data => {
				this.indevidual_receivers = data.receiver;
				this.receivers = data.receiver;
				this.receiver_companies = data.company;
				//this.receivers.unshift({id: '', text: "---Select Client---"});
			},
			() => {
				$('#loader').hide();
			}
		);
		this.validateaddDonationForm();
		this.validateCompleteDonationForm();
		this.validateChangeDonationForm();
	}
	isArray(value: any): boolean {
		return Array.isArray(value);
	}
	parseParcelNames(data: any[]) {
		this.parsedParcelNames = data
			.filter(item => item.parcel.parcel_name)
			.map(item => {
				const parcelName = item.parcel.parcel_name;
				try {
					item.parcel.parcel_name = JSON.parse(parcelName);
				} catch (error) {
					console.error('Error parsing JSON:', error);
					item.parcel.parcel_name = null;
				}
				return item.parcel.parcel_name;
			});
	}


	setPage(event: any) {
		this.page = this.current_page = event.page;
		this.listAllDonationItem();
	}
	changeReceiverType(type) {
		if (type == 1) {
			this.receivers = this.indevidual_receivers;
			this.receive_type = 'Receiver';
		} else {
			this.receivers = this.receiver_companies;
			this.receive_type = 'Receiver Organisation';
		}
	}

	validateaddDonationForm(): void {
		this.addDonationForm = this.formBuilder.group({
			receiver_id: ['', [Validators.required]],
			receiver_type: [''],
		});
	}

	validateCompleteDonationForm(): void {
		this.completeDonationForm = this.formBuilder.group({
			id: ['', [Validators.required]],
			delivered_by: ['', [Validators.required]],
			received_by: ['', [Validators.required]],
			delivery_date: [''],
			comments: [''],
		});
	}
	validateChangeDonationForm(): void {
		this.changeDonationForm = this.formBuilder.group({
			id: ['', [Validators.required]],
			delivered_by: ['', [Validators.required]],
			location_id: ['', [Validators.required]],
			received_by: ['', [Validators.required]],
			delivery_date: ['', [Validators.required]],
			comments: [''],
		});
	}



	listAllDonationItem(page = '') {
		$('#loader').show();
		if (page !== '') {
			this.page = 0;
		}
		this.donationParcelsService.listDonationItem(this.searchTerm, this.page, this.receiver)
			.subscribe((res) => {
				this.response = res;
				this.donationParcels = this.response.data;
				this.parseParcelNames(this.donationParcels);
				this.total_item = this.response.total;
				this.item_per_page = this.response.per_page;
				this.current_page = this.response.current_page;
				this.from_page = this.response.from;
				this.to_page = this.response.to;
				table_responsive();
				$('#loader').hide();
			}, () => {
				$('#loader').hide();
			});
	}
	editDonationItem(id: number) {
		this.router.navigate(['./admin/donation-parcels/edit', id]);
	}

	addDonationItem() {
		if (this.addDonationForm.invalid) { return; }
		var values = this.addDonationForm.value;
		$("#AddDonationParcelModal").modal('hide');
		this.router.navigate(['./admin/donation-parcels/add/' + values.receiver_id]);
	}


	viewRecord(id: number) {
		$('#loader').show();
		this.selected_parcel_name = [];
		this.record_detail = [];
		let parcelName = '';
		
		this.donationParcelsService.editDonationItem(id).subscribe(
			result => {
				// Selected Parcels names
				let parcelName = '';
				console.log("Befor: "+result.parcel.parcel_name);

				if(result.parcel.parcel_name != '' && result.parcel.parcel_name != 'null' && result.parcel.parcel_name != null ){

					parcelName = result.parcel.parcel_name;
					console.log("IF: "+parcelName);

					this.selected_parcel_name.push(parcelName);
				    this.selected_parcel_name = JSON.parse(this.selected_parcel_name);
				}else{
					
					parcelName = '[" '+result.parcel.title+'"]';
					console.log("Else: "+parcelName);
					this.selected_parcel_name.push(parcelName);
				    this.selected_parcel_name = JSON.parse(this.selected_parcel_name);

				}



				// this.selected_parcel_name.push(result.parcel.parcel_name);
				// this.selected_parcel_name.push(parcelName);
				// this.selected_parcel_name = JSON.parse(this.selected_parcel_name);
				this.record_detail = result;
				$("#ViewDetailModal").modal('show');
				$('#loader').hide();
			}
		);
	}

	deleteDonationItem(id: number, status: number) {
		if (window.confirm("Are you sure you want to delete this donation?")) {
			var stock_restore = 0;
			if (status != 1) {
				if (window.confirm("Do you want to restore items in stock?")) stock_restore = 1
			}
			$('#loader').show();
			this.donationParcelsService.deleteDonationItem(id, stock_restore).subscribe(
				result => {
					if (result.success) {
						_notificaiton("success", result.message);
						this.listAllDonationItem();
					} else {
						_notificaiton("error", result.message);
					}
					$('#loader').hide();
				}
			);
		}
	}

	changeDonationStatus(id, event, type) {
		$("#loader").show();
		let status: number = event.target.value.trim();
		if (status == 3 && !window.confirm("Are you sure you want to change the status to cancel")) {
			event.target.value = event.target.getAttribute('data-selected-value');
			$("#loader").hide();
			return;
		}

		if (type == 'delivery' && (status == 1 || status == 2)) {
			this.donation_state = status;
			if (status == 1) {
				this.completeDonationForm.get("received_by").setValidators([Validators.required]);
			} else {
				this.completeDonationForm.get("received_by").clearValidators();

			}
			this.donationParcelsService.editDonationItem(id).subscribe(
				data => {
					let deliveryDate: any = '';
					if (data.delivery_date != '' && data.delivery_date != null) {
						deliveryDate = new Date(data.delivery_date);
					} else {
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
					this.completeDonationForm.patchValue({
						id: id,
						delivered_by: deliveredBy,
						received_by: receiverName,
						comments: data.comments,
						delivery_date: deliveryDate
					});
					$("#CompleteDonationModal").modal('show');
					$("#loader").hide();
				}
			);
		} else {
			this.donation_state = status;
			// debugger;
			this.donationParcelsService.editDonationItem(id).subscribe(
				data => {
					let deliveryDate: any = '';
					if (data.delivery_date != '' && data.delivery_date != null) {
						deliveryDate = new Date(data.delivery_date);
						//$(".btn-save-delivery").text('Update');
					} else {
						//$(".btn-save-delivery").text('Add');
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
					this.locationOptions = data.location_options;
					this.location_id = data.receiver.location_id;
					this.selectedLocationId = this.location_id;
					this.changeDonationForm.patchValue({
						id: id,
						delivered_by: deliveredBy,
						received_by: receiverName,
						delivery_date: deliveryDate,
						location_id: this.selectedLocationId,
						locations: this.locationOptions,
						comments: data.comments
					});
					//   debugger;
					//   this.locationOptions = data.location_options;
					$("#ChangeDonationModal").modal('show');
					$("#loader").hide();
				}
			);
		}
		// else {
		// 	this.CompleteDonationStatus(id, status);
		// }
	}
	CompleteDonationStatus(id, status) {
		var values = this.completeDonationForm.value;
		if (id == 0) {
			id = values.id;
		}
		values.delivery_date = formatDate(values.delivery_date, 'ymd');
		const formData = new FormData();
		Object.entries(values).forEach(
			([key, value]: any[]) => {
				formData.set(key, value);
			}
		);
		this.donationParcelsService.changeDonationStatus(id, status, formData).subscribe(
			response => {
				this.listAllDonationItem();
				$("#CompleteDonationModal").modal('hide');
				_notificaiton("success", response.message);
			});
	}
	ChangeDonation(id, status, callback) {
		$("#loader").show();
		var values = this.changeDonationForm.value;
		if (id == 0) {
			id = values.id;
		}
		//   debugger;
		values.delivery_date = formatDate(values.delivery_date, 'ymd');
		// values.location = values.location;
		values.location_id = this.changeDonationForm.get('location_id').value;
		console.log(values.location_id);
		const formData = new FormData();
		Object.entries(values).forEach(
			([key, value]: any[]) => {
				formData.set(key, value);
			}
		);
		this.donationParcelsService.changeDonationStatus(id, status, formData).subscribe(
			response => {
				this.listAllDonationItem();
				$("#ChangeDonationModal").modal('hide');
				_notificaiton("success", response.message);
			});
	}


	printReceipt(id): void {
		$("#BagQtyModal").modal('show');
		this.record_id = id;
	}
	printReceiptSubmit(): void {
		$('#loader').show();
		$("#printframe").remove();
		$("body").append('<iframe id="printframe" name="printframe" style="height:0px;width:0px;"></iframe>');
		var newWin = window.frames["printframe"];
		this.donationParcelsService.printDonationInvoice(this.record_id, this.bag_qty).subscribe(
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
	addNewReceiver() {
		this.router.navigate(['./admin/receivers'], { queryParams: { add: 1 } });
	}


	public selectedValue(e: any, name: any, form: any): void {
		form.patchValue({ [name]: e.value });
	}







}