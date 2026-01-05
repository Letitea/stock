import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { StockService, RiskAnalysis } from '../../services/stock.service';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType, Chart } from 'chart.js';
import { registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-risk',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatListModule,
    MatProgressBarModule,
    MatChipsModule,
    MatDividerModule,
    BaseChartDirective
  ],
  templateUrl: './risk.component.html',
  styleUrl: './risk.component.css'
})
export class RiskComponent implements OnInit {
  riskData: RiskAnalysis | undefined;

  // Pie Chart Config
  public pieChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'right',
      },
      title: {
        display: true,
        text: 'Asset Allocation (Sector)'
      }
    }
  };
  public pieChartData: ChartData<'pie', number[], string | string[]> = {
    labels: [],
    datasets: [{ data: [] }]
  };
  public pieChartType: ChartType = 'pie';

  constructor(private stockService: StockService) { }

  ngOnInit(): void {
    this.stockService.getRiskAnalysis().subscribe(data => {
      this.riskData = data;
      this.setupChart();
    });
  }

  setupChart() {
    if (this.riskData) {
      const labels = this.riskData.diversity.map(d => d.category);
      const data = this.riskData.diversity.map(d => d.percentage);

      this.pieChartData = {
        labels: labels,
        datasets: [
          {
            data: data,
            backgroundColor: [
              '#FF6384',
              '#36A2EB',
              '#FFCE56',
              '#4BC0C0',
              '#9966FF',
              '#FF9F40'
            ]
          }
        ]
      };
    }
  }
}
