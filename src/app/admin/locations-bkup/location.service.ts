import { Injectable } from '@angular/core';
import { Location } from './location.model';

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  private locations: Location[] = [];

  constructor() {}

  getAllLocations(): Location[] {
    return this.locations;
  }

  getLocation(id: number): Location | undefined {
    return this.locations.find((location) => location.id === id);
  }

  addLocation(location: Location): void {
    this.locations.push(location);
  }

  updateLocation(updatedLocation: Location): void {
    const index = this.locations.findIndex((location) => location.id === updatedLocation.id);
    if (index !== -1) {
      this.locations[index] = updatedLocation;
    }
  }

  deleteLocation(id: number): void {
    const index = this.locations.findIndex((location) => location.id === id);
    if (index !== -1) {
      this.locations.splice(index, 1);
    }
  }
}
