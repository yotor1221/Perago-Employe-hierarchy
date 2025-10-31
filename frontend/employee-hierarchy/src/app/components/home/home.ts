import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { PositionService } from '../../Services/position.service';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { extractBackendErrorMessage } from '../../utils/error.helper'; // Import the helper

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, MatButtonModule, RouterLink, MatSnackBarModule],
  templateUrl: "./home.html",
  styleUrl: "./home.css"
})
export class HomeComponent implements OnInit {
  totalPositions = 0;

  constructor(
    private positionService: PositionService,
    private snackBar: MatSnackBar
  ) { }

  ngOnInit() {
    this.positionService.getAllPositions().subscribe({
      next: (positions) => {
        this.totalPositions = positions.length;
      },
      error: (err) => {
        const errorMessage = extractBackendErrorMessage(err);
        console.error('Error loading positions:', err);
        this.snackBar.open(`Failed to load total positions: ${errorMessage}`, 'Close', { duration: 5000 });
      }
    });
  }
}
