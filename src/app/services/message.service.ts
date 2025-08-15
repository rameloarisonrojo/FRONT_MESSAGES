import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { catchError, Observable, throwError } from "rxjs";

export interface Message {
  id: number;
  text: string;
  done?: boolean;
}
@Injectable({ providedIn: 'root' })
export class MessageService {
  private apiUrl = 'http://localhost:3000/api/messages';
  constructor(
    private http: HttpClient
  ){}

  private handleError(error: HttpErrorResponse) {
    console.error('Erreur API : ', error);
    return throwError(() => new Error('Erreur de communication avec le serveur'));
    
  }

  getMessages(): Observable<Message[]>{
    return this.http.get<Message[]>(this.apiUrl).pipe(catchError(this.handleError));
  }

  addMessage(text: string): Observable<Message>{
    return this.http.post<Message>(this.apiUrl, {text}).pipe(catchError(this.handleError));
  }

  updateMessage(id: number, text: string, done: boolean = false): Observable<Message>{
    return this.http.put<Message>(`${this.apiUrl}/${id}`, { text, done }).pipe(catchError(this.handleError));
  }

  deleteMessage(id: number): Observable<Message>{
    return this.http.delete<Message>(`${this.apiUrl}/${id}`).pipe(catchError(this.handleError));
  }

  deleteAllMessages(): Observable<any> {
    return this.http.delete(`${this.apiUrl}`);
  }
}