import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { RoleCapabilitiesService } from './role-capabilities.service';
import { AuthenticationService } from '../../authentication/authentication.service';

declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-role-capabilities',
  templateUrl: './role-capabilities.component.html',
  styleUrls: ['./role-capabilities.component.css']
})
export class RoleCapabilitiesComponent implements OnInit {
  title = 'Role Capabilities';
  roleCapabilitiesForm: FormGroup;
  error:boolean = false;
  role_id:any = '';
  response:any = [];
  selected_capibilities:any = [];
	rolesArray:any = [];
  roles:any = [];
	
  constructor(private titleService: Title, private route: ActivatedRoute, private router: Router, private formBuilder:FormBuilder, private roleCapabilitiesService:RoleCapabilitiesService, private authService: AuthenticationService) { }

  ngOnInit() {
		$('#loader').show();
		this.title = this.authService.generatePageTitle( this.title );
		this.titleService.setTitle(this.title);
		this.rolesArray = this.initCapabilitesArray();
		this.route.paramMap.subscribe(params => {
			 $('#loader').show();
			 this.role_id = params.get("id");
			 if( this.role_id ){
				 this.rolesArray = this.initCapabilitesArray();
				 this.roleCapabilitiesService.getRoleByID(this.role_id).subscribe(
						data => {
							this.selected_capibilities = data.capabilities;
							if(this.selected_capibilities){
									let selected_arr = this.selected_capibilities;
									this.rolesArray.map(function (data, index) {
										data.values.map(function(arr){
											if( selected_arr.indexOf(arr.key) >= 0 ){
												arr.checked = true;
											}
										});
									});
							 }
							 $('#loader').hide();
						}
					);
			 }else{
				 this.role_id = '';
			 }
		});
	  this.validateRoleCapabilitiesForm();
		
	  this.roleCapabilitiesService.getRoles().subscribe(
			data => {
				this.roles = data;
				$('#loader').hide();
			}
	  );
  }
  
  validateRoleCapabilitiesForm():void{
	  this.roleCapabilitiesForm = this.formBuilder.group({
			role: [''],
	  });
  }
	
	loadRoleCapabilities(event){
		let roleid:number = event.target.value.trim();
		this.router.navigate(['/admin/role-capabilities/'+roleid]);
  }
	
  onSubmit(roleCapabilitiesForm:any){
	    $('#loader').show();
	    var fd = new FormData( $('#roleCapabilitiesForm')[0] );
		this.roleCapabilitiesService.submitRoleCapabilities(fd, this.role_id).subscribe(
			res => {
				if( res.success ){
					this.error = false;
					_notificaiton("success", res.message);
					if( window.confirm("Changes will take effect after logout. Do you want to logout?") ){
						this.authService.logoutUser();
					}else{
						this.router.navigate(['/admin/role-capabilities/'+this.role_id]);			
					}
				}else{
					this.error = true;
					_notificaiton("error", res.message);
				}
			},
			err => {
				this.error = true;
				if( err instanceof HttpErrorResponse ){
					if( err.status == 422 ){
						_notificaiton("error", err.error);
					}else{
						_notificaiton("error", err.statusText);
					}
				}
			},
			() => {
				$('#loader').hide();
			}
	  );
  }
 
  initCapabilitesArray(){
	 return [{
		"title": "Dashboard", 
		"name": "dashboard", 
		"values": [
				{
					"key": "total_donor", 
					"title":"Total Donor", 
					"checked": false
				},
				{
					"key": "total_donation", 
					"title":"Total Donation", 
					"checked": false
				},
				{
					"key": "total_volunteers", 
					"title":"Total Volunteers", 
					"checked": false
				},
				{
					"key": "total_receivers", 
					"title":"Total Receivers", 
					"checked": false
				},
				{
					"key": "total_referrals", 
					"title":"Total Referrals", 
					"checked": false
				},
				{
					"key": "total_employees", 
					"title":"Total Volunteers", 
					"checked": false
				},
				{
					"key": "total_users", 
					"title":"Total Users", 
					"checked": false
				},
				{
					"key": "donation_received_chart", 
					"title":"Donation Received Chart", 
					"checked": false
				},
				{
					"key": "donated_parcels_chart", 
					"title":"Donated Parcels Chart", 
					"checked": false
				}
			]
		},{
			"title": "Donor Management", 
			"name": "donor_management", 
			"values": [
				{
					"key": "add_donor", 
					"title":"Add Donor", 
					"checked": false
				},
				{
					"key": "edit_donor", 
					"title":"Edit Donor", 
					"checked": false
				},
				{
					"key": "delete_donor", 
					"title":"Delete Donor", 
					"checked": false
				},
				{
					"key": "view_donor", 
					"title":"View Donor", 
					"checked": false
				}
			]
		},{
		"title": "Donation Management", 
		"name": "donation_management", 
		"values": [
				{
					"key": "add_donation", 
					"title":"Add Donation", 
					"checked": false
				},
				{
					"key": "edit_donation", 
					"title":"Edit Donation", 
					"checked": false
				},
				{
					"key": "delete_donation", 
					"title":"Delete Donation", 
					"checked": false
				},
				{
					"key": "view_donation", 
					"title":"View Donation", 
					"checked": false
				}
			]
		},{
		"title": "Receiver Management", 
		"name": "receiver_management", 
		"values": [
			{
				"key": "add_receiver", 
				"title":"Add Receiver", 
				"checked": false
			},
			{
				"key": "edit_receiver", 
				"title":"Edit Receiver", 
				"checked": false
			},
			{
				"key": "delete_receiver", 
				"title":"Delete Receiver", 
				"checked": false
			},
			{
				"key": "view_receiver", 
				"title":"View Receiver", 
				"checked": false
			}
		]
	 },{
		"title": "Referrer Management", 
		"name": "referrer_management", 
		"values": [
			{
				"key": "add_referrer", 
				"title":"Add Referrer", 
				"checked": false
			},
			{
				"key": "edit_referrer", 
				"title":"Edit Referrer", 
				"checked": false
			},
			{
				"key": "delete_referrer", 
				"title":"Delete Referrer", 
				"checked": false
			},
			{
				"key": "view_referrer", 
				"title":"View Referrer", 
				"checked": false
			}
		]
	 },{
		"title": "Category Management", 
		"name": "category_management", 
		"values": [
			{
				"key": "add_category", 
				"title":"Add Category", 
				"checked": false
			},
			{
				"key": "edit_category", 
				"title":"Edit Category", 
				"checked": false
			},
			{
				"key": "delete_category", 
				"title":"Delete Category", 
				"checked": false
			},
			{
				"key": "view_category", 
				"title":"View Category", 
				"checked": false
			}
		]
	 },{
		"title": "Item Management", 
		"name": "item_management", 
		"values": [
			{
				"key": "add_item", 
				"title":"Add Item", 
				"checked": false
			},
			{
				"key": "edit_item", 
				"title":"Edit Item", 
				"checked": false
			},
			{
				"key": "delete_item", 
				"title":"Delete Item", 
				"checked": false
			},
			{
				"key": "view_item", 
				"title":"View Item", 
				"checked": false
			}
		]
	 },{
		"title": "Location Management", 
		"name": "location_management", 
		"values": [
			{
				"key": "add_location", 
				"title":"Add Location", 
				"checked": false
			},
			{
				"key": "edit_location", 
				"title":"Edit Location", 
				"checked": false
			},
			{
				"key": "delete_location", 
				"title":"Delete Location", 
				"checked": false
			},
			{
				"key": "view_item", 
				"title":"View Location", 
				"checked": false
			}
		]
	 },{
		"title": "Parcel Management", 
		"name": "parcel_management", 
		"values": [
			{
				"key": "add_parcel", 
				"title":"Add Parcel", 
				"checked": false
			},
			{
				"key": "edit_parcel", 
				"title":"Edit Parcel", 
				"checked": false
			},
			{
				"key": "delete_parcel", 
				"title":"Delete Parcel", 
				"checked": false
			},
			{
				"key": "view_parcel", 
				"title":"View Parcel", 
				"checked": false
			}
		]
	 },{
		"title": "Stock Management", 
		"name": "stock_management", 
		"values": [
			{
				"key": "add_stock", 
				"title":"Add Stock", 
				"checked": false
			},
			{
				"key": "edit_stock", 
				"title":"Edit Stock", 
				"checked": false
			},
			{
				"key": "delete_stock", 
				"title":"Delete Stock", 
				"checked": false
			},
			{
				"key": "view_stock", 
				"title":"View Stock", 
				"checked": false
			},
			{
				"key": "print_stock", 
				"title":"Print Stock", 
				"checked": false
			}
		]
	 },{
		"title": "Donation Parcel Management", 
		"name": "donation_parcel_management", 
		"values": [
			{
				"key": "add_donation_parcel", 
				"title":"Add Donation Parcel", 
				"checked": false
			},
			{
				"key": "edit_donation_parcel", 
				"title":"Edit Donation Parcel", 
				"checked": false
			},
			{
				"key": "delete_donation_parcel", 
				"title":"Delete Donation Parcel", 
				"checked": false
			},
			{
				"key": "view_donation_parcel", 
				"title":"View Donation Parcel", 
				"checked": false
			}
		]
	 },{
		"title": "Staff Management", 
		"name": "staff_management", 
		"values": [
			{
				"key": "add_staff", 
				"title":"Add Staff", 
				"checked": false
			},
			{
				"key": "edit_staff", 
				"title":"Edit Staff", 
				"checked": false
			},
			{
				"key": "delete_staff", 
				"title":"Delete Staff", 
				"checked": false
			}
		]
	 },{
		"title": "Settings", 
		"name": "settings", 
		"values": [
			{
				"key": "manage_settings", 
				"title":"Manage Settings", 
				"checked": false
			}
		]
	 },{
		"title": "Report Management", 
		"name": "report_management", 
		"values": [
			{
				"key": "donor_report", 
				"title":"Donor Report", 
				"checked": false
			},{
				"key": "donation_report", 
				"title":"Donation Report", 
				"checked": false
			},{
				"key": "donated_parcel_report", 
				"title":"Donated Parcel Report", 
				"checked": false
			},{
				"key": "item_report", 
				"title":"Item Report", 
				"checked": false
			},{
				"key": "receiver_report", 
				"title":"Receiver Report", 
				"checked": false
			},{
				"key": "referrer_report", 
				"title":"Referrer Report", 
				"checked": false
			},{
				"key": "user_report", 
				"title":"User Report", 
				"checked": false
			}
		]
	 },{
		"title": "Delivery Schedule Management", 
		"name": "delivery_schedule_management", 
		"values": [
			{
				"key": "need_scheduling", 
				"title":"Need Schedule", 
				"checked": false
			},
			{
				"key": "packing", 
				"title":"Packing", 
				"checked": false
			},
			{
				"key": "needs_to_be_delivered", 
				"title":"Needs To Be Delivered", 
				"checked": false
			},
			{
				"key": "delivered", 
				"title":"Delivered", 
				"checked": false
			},
			{
				"key": "not_delivered", 
				"title":"Not Delivered", 
				"checked": false
			}
		]
	 },{
		"title": "Notifications", 
		"name": "notifications", 
		"values": [
			{
				"key": "manage_notifications", 
				"title":"Manage Notifications", 
				"checked": false
			}
		]
	 },{
		"title": "Role & Capabilities", 
		"name": "role_capabilities", 
		"values": [
			{
				"key": "manage_role_capabilities", 
				"title":"Manage Role Capabilities", 
				"checked": false
			}
		]
	 },{
		"title": "User Management", 
		"name": "user_management", 
		"values": [
			{
				"key": "add_user", 
				"title":"Add User", 
				"checked": false
			},
			{
				"key": "edit_user", 
				"title":"Edit User", 
				"checked": false
			},
			{
				"key": "delete_user", 
				"title":"Delete User", 
				"checked": false
			}
		]
	 }];
	}
 
}
