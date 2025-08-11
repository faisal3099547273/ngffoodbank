import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { LocationsService } from '../locations.service';
import { Select2OptionData } from 'ng2-select2';

declare function _notificaiton(status, message): any;
declare var $;

@Component({
  selector: 'app-edit-location',
  templateUrl: './edit-location.component.html',
  styleUrls: ['./edit-location.component.css']
})
export class EditLocationComponent implements OnInit {
  locationId: number;
  title = 'Edit Location';
  locationForm: FormGroup;
  error: boolean = false;
  error_message: string = '';
  response: any = [];
  units: [];
  public categories: Array<Select2OptionData>;
  public startValue: string = '';

  constructor(
    private titleService: Title,
    private router: Router,
    private route: ActivatedRoute, // Used to get the location ID from the route
    private formBuilder: FormBuilder,
    private locationService: LocationsService
  ) {}

  ngOnInit() {
    $('#loader').hide();
    this.title = this.titleService.getTitle();
    this.titleService.setTitle(this.title);
    this.validateLocationForm();
    
    // Retrieve the location ID from the route and load the data for editing
    this.route.params.subscribe(params => {
      this.locationId = +params['id']; // Assuming your route parameter is named 'id'
      if (this.locationId) {
        // Fetch the location data by ID and populate the form fields
        this.locationService.editLocation(this.locationId).subscribe(
          (locationData) => {
            // Populate the form fields with the location data
            this.locationForm.patchValue({
              name: locationData.location_name,
              place: locationData.place
              // Add more fields as needed
            });
          },
          (err) => {
            // Handle error when fetching location data
          }
        );
      }
    });
  }

  get fbc() {
    return this.locationForm.controls;
  }

  validateLocationForm(): void {
    this.locationForm = this.formBuilder.group({
      name: ['', [Validators.required]],
      place: ['']
      // Add more form controls as needed for editing location data
    });
  }

  onSubmit(): void {
    if (this.locationForm.invalid) {
      return;
    }

    $('#loader').show();
    const formData = new FormData();
    Object.entries(this.locationForm.value).forEach(([key, value]: any[]) => {
      formData.set(key, value);
    });

    // Implement the updateLocation method in your locationService
    this.locationService.updateLocation(this.locationId,formData).subscribe(
      (response) => {
        if (response.success) {
          this.error = false;
          _notificaiton('success', response.message);
          this.router.navigate(['/admin/locations']);
        } else {
          this.error = true;
          _notificaiton('error', response.message);
        }
        $('#loader').hide();
      },
      (err) => {
        this.error = true;
        $('#loader').hide();
        if (err instanceof HttpErrorResponse) {
          if (err.status === 422) {
            _notificaiton('error', err.error);
          } else {
            _notificaiton('error', err.statusText);
          }
        }
      }
    );
  }

  redirectTo(uri:string){
    this.router.navigateByUrl('/', {skipLocationChange: true}).then(()=>
    this.router.navigate([uri]));
    $('html,body').animate({ scrollTop: 0 }, 'slow');
 }

  public selectedValue(e: any, name: any, form: any): void {
    form.patchValue({ [name]: e.value });
  }
}
