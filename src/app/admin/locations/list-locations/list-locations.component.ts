import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, Router } from '@angular/router';
import { LocationsService } from '../locations.service'; // Import your locations service
import { AuthenticationService } from '../../../authentication/authentication.service';
declare function _notificaiton(status, message): any;
declare function table_responsive(): any;
declare var $;

@Component({
  selector: 'app-list-location',
  templateUrl: './list-locations.component.html',
  styleUrls: ['./list-locations.component.css']
})
export class ListLocationComponent implements OnInit {
  title = 'All Locations';
  locations: any = [];
  location_detail: any = [];
  private page: number = 0;
  private current_page: number;
  private total_location: number;
  private location_per_page: number;
  private from_page: number;
  private to_page: number;
  searchTerm: string;
  response: any;

  constructor(
    private titleService: Title,
    private route: ActivatedRoute,
    private router: Router,
    private locationsService: LocationsService, // Use your locations service here
    private authService: AuthenticationService
  ) {}

  ngOnInit() {
    $('#loader').show();
    this.title = this.authService.generatePageTitle(this.title);
    this.titleService.setTitle(this.title);
    let page = this.route.snapshot.params['page'];
    if (typeof page !== 'undefined') this.page = page;
    this.listAllLocations();
  }

  setPage(event: any) {
    this.page = this.current_page = event.page;
    this.listAllLocations();
  }

  listAllLocations(page = '') {
    $('#loader').show();
    if (page !== '') {
      this.page = 0;
    }
    this.locationsService
      .listLocations(this.searchTerm, this.page)
      .subscribe((res) => {
        // debugger;
        this.response = res;
        this.locations = this.response;
        // this.total_location = this.response.total;
        // this.location_per_page = this.response.per_page;
        // this.current_page = this.response.current_page;
        // this.from_page = this.response.from;
        // this.to_page = this.response.to;
        table_responsive();
        $('#loader').hide();
      });
  }

  editLocation(id: number) {
    this.router.navigate(['./admin/locations/edit', id]);
  }

  deleteLocation(id: number) {
    if (window.confirm('Some other user may used this location.If you deletet it effect data.Are you sure you want to delete this location?')) {
      this.locationsService.deleteLocation(id).subscribe((response) => {
        if (response.success) {
          _notificaiton('success', response.message);
          this.listAllLocations();
        } else {
          _notificaiton('error', response.message);
        }
      });
    }
  }

  viewLocation(id: number) {
    $('#loader').show();
    this.location_detail = [];
    this.locationsService.editLocation(id).subscribe((result) => {
      this.location_detail = result;
      $('#ViewLocationDetailModal').modal('show');
      $('#loader').hide();
    });
  }
}
