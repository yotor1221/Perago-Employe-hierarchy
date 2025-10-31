import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Position } from '../model/position';

@Injectable({
  providedIn: 'root'
})
export class PositionService {
  private apiUrl = 'http://localhost:5294/positions';

  constructor(private http: HttpClient) { }

  getAllPositions(): Observable<Position[]> {
    return this.http.get<Position[]>(this.apiUrl);
  }

  getPosition(id: string): Observable<Position> {
    return this.http.get<Position>(`${this.apiUrl}/${id}`);
  }

  createPosition(position: Partial<Position>): Observable<Position> {
    return this.http.post<Position>(this.apiUrl, position);
  }

  updatePosition(position: Position): Observable<Position> {
    return this.http.put<Position>(`${this.apiUrl}/${position.id}`, position);
  }

  deletePosition(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getOrganizationTree(): Observable<Position[]> {
    return this.http.get<Position[]>(`${this.apiUrl}/tree`);
  }

  getChildren(parentId: string): Observable<Position[]> {
    return this.http.get<Position[]>(`${this.apiUrl}/${parentId}/children`);
  }
}