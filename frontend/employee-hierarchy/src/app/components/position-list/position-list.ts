import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { PositionService } from '../../Services/position.service';
import { Position } from '../../models/position.model';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { extractBackendErrorMessage } from '../../utils/error.helper';
import { MatFormField, MatLabel } from "@angular/material/form-field";
import { FormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';


@Component({
  selector: 'app-position-list',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatInputModule, MatButtonModule, MatIconModule, FormsModule, RouterLink, MatSnackBarModule, MatFormField, MatLabel],
  templateUrl: "./position-list.html",
  styleUrl: "./position-list.css",
})
export class PositionListComponent implements OnInit {
  displayedColumns: string[] = ['id', 'name', 'description', 'parent', 'actions'];
  dataSource = new MatTableDataSource<Position>([]);
  searchId?: number;
  searchNotFound: boolean = false;

  constructor(
    private positionService: PositionService,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit() {
    this.loadPositions();
  }

  loadPositions() {
    this.positionService.getAllPositions().subscribe({
      next: (positions) => {
        this.dataSource.data = positions;
      },
      error: (err) => {
        const errorMessage = extractBackendErrorMessage(err);
        console.error('Error loading positions for list:', errorMessage, err);
        this.snackBar.open(`Failed to load positions: ${errorMessage}`, 'Close', { duration: 5000 });
      }
    });
  }


  onSearch(): void {
    if (!this.searchId) return;
    this.positionService.getPosition(this.searchId).subscribe({
      next: (data: Position | null) => {
        const result = data ? [data] : [];
        this.dataSource = new MatTableDataSource<Position>(result);
        this.searchNotFound = result.length === 0;
      },
      error: (err) => {
        console.error('Error fetching position:', err);
        this.dataSource = new MatTableDataSource<Position>([]); // clear table
        this.searchNotFound = true;
      }
    });
  }


  onDelete(id: number) {
    if (confirm('Delete this position?')) {
      this.positionService.deletePosition(id).subscribe({
        next: () => {
          this.loadPositions();
          this.snackBar.open('Position deleted successfully!', 'Close', { duration: 3000 });
        },
        error: (err) => {
          const errorMessage = extractBackendErrorMessage(err);
          console.error('Error deleting position from list:', errorMessage, err);
          this.snackBar.open(`Failed to delete position: ${errorMessage}`, 'Close', { duration: 5000 });
        }
      });
    }
  }
}
