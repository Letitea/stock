import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { StockService, RiskAnalysis } from '../../services/stock.service';

@Component({
  selector: 'app-risk',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatListModule, MatProgressBarModule, MatChipsModule, MatDividerModule],
  templateUrl: './risk.component.html',
  styleUrl: './risk.component.css'
})
export class RiskComponent implements OnInit {
  riskData: RiskAnalysis | null = null;

  constructor(private stockService: StockService) { }

  ngOnInit(): void {
    this.stockService.getRiskAnalysis().subscribe(data => {
      this.riskData = data;
    });
  }
}
