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
    selector: 'app-dividend-dialog',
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
    <h2 mat-dialog-title>Record Dividend: {{data.symbol}} {{data.name}}</h2>
    <mat-dialog-content>
        <form [formGroup]="dividendForm">
            <div class="row">
                <p>Held Quantity: <strong>{{data.quantity}}</strong> shares</p>
            </div>
            
            <mat-form-field appearance="fill" class="full-width">
                <mat-label>Date Received</mat-label>
                <input matInput [matDatepicker]="picker" formControlName="date">
                <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
                <mat-datepicker #picker></mat-datepicker>
            </mat-form-field>

            <mat-form-field appearance="fill" class="full-width">
                <mat-label>Dividend Per Share</mat-label>
                <input matInput type="number" formControlName="pricePerShare">
            </mat-form-field>

            <div class="total-preview" *ngIf="dividendForm.get('pricePerShare')?.value">
                Total Amount: {{ (dividendForm.get('pricePerShare')?.value * data.quantity) | currency:'TWD' }}
            </div>
        </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
        <button mat-button (click)="cancel()">Cancel</button>
        <button mat-raised-button color="primary" [disabled]="dividendForm.invalid" (click)="confirm()">Confirm</button>
    </mat-dialog-actions>
  `,
    styles: [`
    .full-width { width: 100%; margin-bottom: 10px; }
    .row { margin-bottom: 15px; color: #666; }
    .total-preview { font-weight: bold; color: #2196f3; margin-top: 10px; }
  `]
})
export class DividendDialogComponent implements OnInit {
    dividendForm: FormGroup;

    constructor(
        private fb: FormBuilder,
        private dialogRef: MatDialogRef<DividendDialogComponent>,
        private stockService: StockService,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        this.dividendForm = this.fb.group({
            date: [new Date(), Validators.required],
            pricePerShare: [null, [Validators.required, Validators.min(0.01)]]
        });
    }

    ngOnInit(): void { }

    confirm(): void {
        if (this.dividendForm.valid) {
            const formValue = this.dividendForm.value;
            const date = new Date(formValue.date);
            const formattedDate = date.toISOString().split('T')[0];

            const dividendData = {
                id: this.data.id,
                date: formattedDate,
                pricePerShare: formValue.pricePerShare
            };

            this.stockService.recordDividend(dividendData).subscribe({
                next: (res) => this.dialogRef.close(true),
                error: (err) => alert('Failed: ' + err.error.error)
            });
        }
    }

    cancel(): void {
        this.dialogRef.close(false);
    }
}
