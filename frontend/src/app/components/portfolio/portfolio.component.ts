import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { StockService, StockHolding } from '../../services/stock.service';
import { StockFormComponent } from '../stock-form/stock-form.component';
import { SellDialogComponent } from '../sell-dialog/sell-dialog.component';
import { DividendDialogComponent } from '../dividend-dialog/dividend-dialog.component';

@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatButtonModule, MatIconModule, MatDialogModule],
  templateUrl: './portfolio.component.html',
  styleUrl: './portfolio.component.css'
})
export class PortfolioComponent implements OnInit {
  displayedColumns: string[] = ['symbol', 'name', 'buyDate', 'quantity', 'buyPrice', 'currentPrice', 'gainLoss', 'gainLossPercent', 'actions'];
  portfolio: StockHolding[] = [];

  constructor(private stockService: StockService, private dialog: MatDialog) { }

  ngOnInit(): void {
    this.loadPortfolio();
  }

  loadPortfolio() {
    this.stockService.getPortfolio().subscribe(data => {
      this.portfolio = data;
    });
  }

  openAddStockDialog(): void {
    const dialogRef = this.dialog.open(StockFormComponent, {
      width: '400px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadPortfolio();
      }
    });
  }

  editStock(stock: StockHolding): void {
    const dialogRef = this.dialog.open(StockFormComponent, {
      width: '400px',
      data: stock
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadPortfolio();
      }
    });
  }

  openSellDialog(stock: StockHolding): void {
    const dialogRef = this.dialog.open(SellDialogComponent, {
      width: '400px',
      data: stock
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadPortfolio();
      }
    });
  }

  openDividendDialog(stock: StockHolding): void {
    const dialogRef = this.dialog.open(DividendDialogComponent, {
      width: '400px',
      data: stock
    });
    // No need to reload portfolio usually as quantity/price doesn't change, but history does.
    // But let's reload anyway to be safe/consistent.
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadPortfolio();
      }
    });
  }

  deleteStock(id: number): void {
    if (confirm('Delete this record completely? (Use Sell for realized gains)')) {
      this.stockService.deleteStock(id).subscribe(() => {
        this.loadPortfolio();
      });
    }
  }
}
