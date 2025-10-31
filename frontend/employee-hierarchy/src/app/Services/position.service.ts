import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Position } from '../models/position.model';

@Injectable({
    providedIn: 'root'
})
export class PositionService {
    private apiUrl = 'http://localhost:5294/api';

    constructor(private http: HttpClient) { }

    createPosition(position: Omit<Position, "id">): Observable<Position> {
        return this.http.post<Position>(`${this.apiUrl}/Positions`, position);
    }

    updatePosition(id: number, position: Partial<Position>): Observable<Position> {
        return this.http.put<Position>(`${this.apiUrl}/Positions/${id}`, position);
    }

    getPosition(id: number): Observable<Position> {
        return this.http.get<Position>(`${this.apiUrl}/Positions/${id}`);
    }

    getOrgTree(): Observable<Position[]> {
        return this.http.get<Position[]>(`${this.apiUrl}/Positions/tree`);
    }

    getChildren(parentId: number): Observable<Position[]> {
        return this.http.get<Position[]>(`${this.apiUrl}/Positions/${parentId}/children`);
    }

    deletePosition(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/Positions/${id}`);
    }

    getAllPositions(): Observable<Position[]> {
        return this.http.get<Position[]>(`${this.apiUrl}/Positions`);
    }
}