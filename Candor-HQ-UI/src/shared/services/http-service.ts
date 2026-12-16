// // // 
// // import { HttpClient, HttpHeaders } from '@angular/common/http';
// // import { Injectable } from '@angular/core';
// //  import { Observable } from 'rxjs';
// // @Injectable({
// //   providedIn: 'root'
// // })
// // export class HttpServiceService {
// //   // apiUrl = environment.apiurls;
// //   headers= new HttpHeaders({
// //     'Content-Type': 'application/json'
// //   })
// //   apiUrl: any;
// //   constructor(private http: HttpClient) { }

// //   httpGet(apiUrls:any, param:any={}): Observable<any[]> {
// //     return this.http.get<any[]>(`${this.apiUrl}${apiUrls}`, { params: param });
// //   }

// //   httpDelete(apiUrls:any, param:any={}): Observable<any[]> {
// //     return this.http.delete<any[]>(`${this.apiUrl}${apiUrls}`, { params: param });
// //   }

// //   httpPost(apiUrls:any, param:any): Observable<any[]> {
// //     return this.http.post<any[]>(`${this.apiUrl}${apiUrls}`, param,{headers : this.headers});
// //   }

// //   httpPut(apiUrls:any, param:any): Observable<any[]> {
// //     return this.http.put<any[]>(`${this.apiUrl}${apiUrls}`, param,{headers : this.headers});
// //   }

// // }



// import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
// import { Injectable } from '@angular/core';
// import { Observable } from 'rxjs';

// @Injectable({
//   providedIn: 'root'
// })
// export class HttpServiceService {

//   // Replace this with your actual ASP.NET Core backend URL.
// private readonly apiUrl = 'https://localhost:7188';
//   private readonly headers = new HttpHeaders({
//     'Content-Type': 'application/json'
//   });

//   constructor(private http: HttpClient) {}

//   httpGet(apiUrls: string, param: any = {}): Observable<any> {
//     return this.http.get<any>(
//       `${this.apiUrl}${apiUrls}`,
//       { params: param }
//     );
//   }

//   httpDelete(apiUrls: string, param: any = {}): Observable<any> {
//     return this.http.delete<any>(
//       `${this.apiUrl}${apiUrls}`,
//       { params: param }
//     );
//   }

//   httpPost(apiUrls: string, param: any): Observable<any> {
//     return this.http.post<any>(
//       `${this.apiUrl}${apiUrls}`,
//       param,
//       { headers: this.headers }
//     );
//   }

//   httpPut(apiUrls: string, param: any): Observable<any> {
//     return this.http.put<any>(
//       `${this.apiUrl}${apiUrls}`,
//       param,
//       { headers: this.headers }
//     );
//   }
// }



import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HttpServiceService {

  private readonly apiUrl = 'https://localhost:7188';

  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = sessionStorage.getItem('token');

    let headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  httpGet(apiUrls: string, param: any = {}): Observable<any> {
    return this.http.get<any>(
      `${this.apiUrl}${apiUrls}`,
      {
        params: param,
        headers: this.getHeaders()
      }
    );
  }

  httpDelete(apiUrls: string, param: any = {}): Observable<any> {
    return this.http.delete<any>(
      `${this.apiUrl}${apiUrls}`,
      {
        params: param,
        headers: this.getHeaders()
      }
    );
  }

  httpPost(apiUrls: string, param: any): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}${apiUrls}`,
      param,
      {
        headers: this.getHeaders()
      }
    );
  }

  httpPut(apiUrls: string, param: any): Observable<any> {
    return this.http.put<any>(
      `${this.apiUrl}${apiUrls}`,
      param,
      {
        headers: this.getHeaders()
      }
    );
  }
}
