import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class LocationsService {
  constructor(private http: HttpClient) {}

  addLocation(locationData: any): Observable<any> {
    return this.http.post(environment.api_base_url + 'location/add', locationData);
  }

  editLocation(id: number): Observable<any> {
    return this.http.get(environment.api_base_url + 'location/edit/' + id);
  }

  updateLocation(id: number, locationData: any): Observable<any> {
    return this.http.post(
      environment.api_base_url + 'location/update/' + id,
      locationData
    );
  }

  listLocations(term: string, page: number): Observable<any> {
    return this.http.post(
      environment.api_base_url + 'location?page=' + page,
      { term: term }
    );
  }

  getAllLocations(): Observable<any> {
    return this.http.get(environment.api_base_url + 'location/options');
  }

  deleteLocation(id: number): Observable<any> {
    return this.http.delete(environment.api_base_url + 'location/delete/' + id);
  }

  // Add other location-related methods as needed

  // Example:
  // listCategories(id): Observable<any> {
  //   return this.http.get(environment.api_base_url + 'category/options/' + id);
  // }

  // listDonors(): Observable<any> {
  //   return this.http.get(environment.api_base_url + 'donor/options');
  // }

  // listUnits(): Observable<any> {
  //   return this.http.get(environment.api_base_url + 'unit');
  // }

  // searchLocationByBarcode(barcode: any): Observable<any> {
  //   return this.http.get(environment.api_base_url + 'location/barcode/' + barcode);
  // }

  // getLocation(value: any, type: any, patch: boolean): Observable<any> {
  //   if (type == 'barcode') {
  //     return this.http.get(environment.api_base_url + 'location/barcode/' + value);
  //   } else if (type == 'id' && patch == false) {
  //     return this.http.get(environment.api_base_url + 'location/id/' + value);
  //   } else {
  //     return this.http.get(environment.api_base_url + 'location/edit/' + value);
  //   }
  // }

  // addLocationCategory(categoryData: any): Observable<any> {
  //   return this.http.post(environment.api_base_url + 'category/add', categoryData);
  // }
}
