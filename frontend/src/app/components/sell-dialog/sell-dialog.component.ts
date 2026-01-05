import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { StockService } from '../../services/stock.service';

@Component({
    selector: 'app-sell-dialog',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatDatepickerModule,
        MatNativeDateModule
    ],
    template: `
    <h2 mat-dialog-title>Sell Stock: {{data.symbol}} {{data.name}}</h2>
    <mat-dialog-content>
        <form [formGroup]="sellForm">
            <div class="row">
                <p>Currently Held: <strong>{{data.quantity}}</strong> shares</p>
                <p>Avg Buy Price: {{data.buyPrice}}</p>
            </div>
            
            <mat-form-field appearance="fill" class="full-width">
                <mat-label>Sell Date</mat-label>
                <input matInput [matDatepicker]="picker" formControlName="date">
                <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
                <mat-datepicker #picker></mat-datepicker>
            </mat-form-field>

            <mat-form-field appearance="fill" class="full-width">
                <mat-label>Sell Quantity</mat-label>
                <input matInput type="number" formControlName="quantity">
                <mat-error *ngIf="sellForm.get('quantity')?.hasError('max')">
                    Cannot sell more than held.
                </mat-error>
            </mat-form-field>

            <mat-form-field appearance="fill" class="full-width">
                <mat-label>Sell Price (Per Share)</mat-label>
                <input matInput type="number" formControlName="price">
            </mat-form-field>
        </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
        <button mat-button (click)="cancel()">Cancel</button>
        <button mat-raised-button color="warn" [disabled]="sellForm.invalid" (click)="confirmSell()">Confirm Sell</button>
    </mat-dialog-actions>
  `,
    styles: [`
    .full-width { width: 100%; margin-bottom: 10px; }
    .row { display: flex; gap: 20px; margin-bottom: 15px; color: #666; }
  `]
})
export class SellDialogComponent implements OnInit {
    sellForm: FormGroup;

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<SellDialogComponent>,
        private stockService: StockService,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        this.sellForm = this.fb.group({
            date: [new Date(), Validators.required],
            quantity: [data.quantity, [Validators.required, Validators.min(1), Validators.max(data.quantity)]],
            price: [data.currentPrice || data.buyPrice, [Validators.required, Validators.min(0)]]
        });
    }

    ngOnInit(): void { }

    confirmSell(): void {
        if (this.sellForm.valid) {
            const formValue = this.sellForm.value;
            const date = new Date(formValue.date);
            const formattedDate = date.toISOString().split('T')[0];

            const sellData = {
                id: this.data.id,
                date: formattedDate,
                quantity: formValue.quantity,
                price: formValue.price
            };

            this.stockService.sellStock(sellData).subscribe({
                next: (res) => this.dialogRef.close(true),
                error: (err) => alert('Sell failed: ' + err.error.error)
            });
        }
    }

    cancel(): void {
        this.dialogRef.close(false);
    }
}
