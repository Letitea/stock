import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { StockService, Transaction } from '../../services/stock.service';

@Component({
    selector: 'app-history',
    standalone: true,
    imports: [CommonModule, MatTableModule, DatePipe, CurrencyPipe],
    template: `
    <div class="history-container">
      <h2>Transaction History</h2>
      
      <table mat-table [dataSource]="history" class="mat-elevation-z8">
        <!-- Date Column -->
        <ng-container matColumnDef="date">
          <th mat-header-cell *matHeaderCellDef> Date </th>
          <td mat-cell *matCellDef="let element"> {{element.date | date:'yyyy-MM-dd'}} </td>
        </ng-container>

        <!-- Type Column -->
        <ng-container matColumnDef="type">
          <th mat-header-cell *matHeaderCellDef> Type </th>
          <td mat-cell *matCellDef="let element" [ngClass]="{'buy-type': element.type === 'BUY', 'sell-type': element.type === 'SELL'}"> 
            {{element.type}} 
          </td>
        </ng-container>

        <!-- Symbol Column -->
        <ng-container matColumnDef="symbol">
          <th mat-header-cell *matHeaderCellDef> Symbol </th>
          <td mat-cell *matCellDef="let element"> {{element.symbol}} {{element.name}} </td>
        </ng-container>

        <!-- Quantity Column -->
        <ng-container matColumnDef="quantity">
          <th mat-header-cell *matHeaderCellDef> Quantity </th>
          <td mat-cell *matCellDef="let element"> {{element.quantity | number}} </td>
        </ng-container>

        <!-- Price Column -->
        <ng-container matColumnDef="price">
          <th mat-header-cell *matHeaderCellDef> Price </th>
          <td mat-cell *matCellDef="let element"> {{element.price | currency:'TWD':'symbol-narrow':'1.0-2'}} </td>
        </ng-container>

        <!-- Total Column -->
        <ng-container matColumnDef="total">
          <th mat-header-cell *matHeaderCellDef> Total Amt </th>
          <td mat-cell *matCellDef="let element"> {{element.total | currency:'TWD':'symbol-narrow':'1.0-0'}} </td>
        </ng-container>

         <!-- Gain Column -->
         <ng-container matColumnDef="gain">
            <th mat-header-cell *matHeaderCellDef> Realized Gain </th>
            <td mat-cell *matCellDef="let element" [ngClass]="{'positive': element.gain > 0, 'negative': element.gain < 0}"> 
                <span *ngIf="element.gain !== null">{{element.gain | currency:'TWD':'symbol-narrow':'1.0-0'}}</span>
            </td>
          </ng-container>

        <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
        <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
      </table>

      <div *ngIf="history.length === 0" class="no-data">
        No transaction history found.
      </div>
    </div>
  `,
    styles: [`
    .history-container { padding: 20px; }
    table { width: 100%; margin-top: 10px; }
    .positive { color: #f44336; font-weight: bold; } /* Taiwan Red Up */
    .negative { color: #4caf50; font-weight: bold; } /* Taiwan Green Down */
    .buy-type { color: #2196f3; font-weight: bold; }
    .sell-type { color: #ff9800; font-weight: bold; }
    .no-data { margin-top: 20px; color: #666; text-align: center; }
  `]
})
export class HistoryComponent implements OnInit {
    displayedColumns: string[] = ['date', 'type', 'symbol', 'quantity', 'price', 'total', 'gain'];
    history: Transaction[] = [];

    constructor(private stockService: StockService) { }

    ngOnInit(): void {
        this.stockService.getHistory().subscribe(data => {
            this.history = data;
        });
    }
}
