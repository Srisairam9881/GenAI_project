import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProfileResponse {
  rows: number;
  columns: string[];
  numeric: string[];
  categorical: string[];
  missing: number;
  duplicates: number;
  issues: string[];
  ml_ready: boolean;
}

/* ================= AUTOML ================= */

export interface AutoMLResult {
  learning_type: string;
  task: string;
  metric: string;
  best_model: string;
  best_score: number;
  results: {
    model: string;
    score: number;
  }[];
  ai_decision: {
    learning_type: string;
    task: string;
    target: string | null;
    message?: string;
  };
}
export interface ModelCodeResponse {
  code: string;
}

@Injectable({
  providedIn: 'root'
})
export class MlService {

  private readonly API = 'http://127.0.0.1:8077/api/ml';

  constructor(private http: HttpClient) {}

  upload(file: File): Observable<{ message: string; columns: string[] }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ message: string; columns: string[] }>(`${this.API}/upload`, formData);
  }

  profile(): Observable<ProfileResponse> {
    return this.http.get<ProfileResponse>(`${this.API}/profile`);
  }

  clean(): Observable<{ report: string[] }> {
    return this.http.post<{ report: string[] }>(`${this.API}/clean`, {});
  }

  // automl(target: string | null): Observable<any> {
  //   return this.http.post<any>(`${this.API}/automl`, { target });
  // }
  /** 🔥 One-click AutoML (NO target input) */
  automl(): Observable<any> {
    return this.http.post<any>(`${this.API}/automl`, {});
  }

 chat(question: string): Observable<{ answer: string }> {

    return this.http.post<{ answer: string }>(
      `${this.API}/chat`,
      { question }
    );
  }
  
// getBestModelCode(modelName: string) {
//   return this.http.post(`${this.API}/best-model-code`, { model: modelName });
// }
/** 🔥 CRITICAL: explicit generic */
  getBestModelCode(modelName: string): Observable<ModelCodeResponse> {
    return this.http.post<ModelCodeResponse>(
      `${this.API}/best-model-code`,
      { model: modelName }
    );
  }

  download(): Observable<Blob> {
    return this.http.get(`${this.API}/download`, { responseType: 'blob' });
  }
}
