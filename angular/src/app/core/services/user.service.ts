import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '@env/environment';
import { ApiResponse } from '@core/models/auth.model';
import { User, UserProfile, BankAccount } from '@core/models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private base = `${environment.apiUrl}/users`;

  getMe(): Observable<User> {
    return this.http.get<ApiResponse<User>>(`${this.base}/me`).pipe(map(r => r.data!));
  }

  getProfile(): Observable<UserProfile> {
    return this.http.get<ApiResponse<UserProfile>>(`${this.base}/me/profile`).pipe(map(r => r.data!));
  }

  saveProfile(profile: UserProfile): Observable<UserProfile> {
    return this.http.put<ApiResponse<UserProfile>>(`${this.base}/me/profile`, profile).pipe(map(r => r.data!));
  }

  getBankAccount(): Observable<BankAccount> {
    return this.http.get<ApiResponse<BankAccount>>(`${this.base}/me/bank-account`).pipe(map(r => r.data!));
  }

  saveBankAccount(account: BankAccount): Observable<BankAccount> {
    return this.http.put<ApiResponse<BankAccount>>(`${this.base}/me/bank-account`, account).pipe(map(r => r.data!));
  }
}
