// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.
import { JwtHelperService } from "@auth0/angular-jwt";

export const environment = {
  production: false,

  // base_url: 'https://demo.foodbanksuk.org/',Enable for user
  // api_base_url: 'https://demo.foodbanksuk.org/server/api/v1/',
  // assets_base_url: 'https://demo.foodbanksuk.org/server/',

  base_url: 'http://localhost:8000',
  api_base_url: 'http://localhost:8000/api/v1/',
  assets_base_url: 'http://localhost:8000/server/',

  // base_url: 'https://ngfb.foodbanksuk.org/',
  // api_base_url: 'https://ngfb.foodbanksuk.org/server/api/v1/',
  // assets_base_url: 'https://ngfb.foodbanksuk.org/server/',


  // base_url: 'https://crossways.foodbanksuk.org/',
  // api_base_url: 'https://crossways.foodbanksuk.org/server/api/v1/',
  // assets_base_url: 'https://crossways.foodbanksuk.org/server/',


  // base_url: 'https://staging.foodbanksuk.org/',
  // api_base_url: 'https://staging.foodbanksuk.org/server/api/v1/',
  // assets_base_url: 'https://staging.foodbanksuk.org/server/',



  // base_url: 'https://himmah.foodbanksuk.org/',
  // api_base_url: 'https://himmah.foodbanksuk.org/server/api/v1/',
  // assets_base_url: 'https://himmah.foodbanksuk.org/server/',

  // base_url: 'https://trial.foodbanksuk.org/',
  // api_base_url: 'https://trial.foodbanksuk.org/server/api/v1/',
  // assets_base_url: 'https://trial.foodbanksuk.org/server/',

  // base_url: 'https://lutonfoodbank.foodbanksuk.org/',
  // api_base_url: 'https://lutonfoodbank.foodbanksuk.org/server/api/v1/',
  // assets_base_url: 'https://lutonfoodbank.foodbanksuk.org/server/',
};


/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
