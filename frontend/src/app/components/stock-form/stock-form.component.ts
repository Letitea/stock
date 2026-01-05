import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { StockService } from '../../services/stock.service';
import { debounceTime, distinctUntilChanged, switchMap, catchError, filter } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-stock-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule
  ],
  templateUrl: './stock-form.component.html',
  styleUrl: './stock-form.component.css'
})
export class StockFormComponent implements OnInit {
  stockForm: FormGroup;
  priceLoading = false;
  isEditMode = false;
  existingId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<StockFormComponent>,
    private stockService: StockService,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.isEditMode = !!data && !!data.id;
    this.existingId = data?.id || null;

    this.stockForm = this.fb.group({
      symbol: [data?.symbol || '', Validators.required],
      name: [data?.name || ''],
      buyDate: [data?.buyDate ? new Date(data.buyDate) : new Date(), Validators.required],
      quantity: [data?.quantity || '', [Validators.required, Validators.min(1)]],
      buyPrice: [data?.buyPrice || '', [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.stockForm.get('symbol')?.valueChanges.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      filter(symbol => !!symbol),
      switchMap(symbol => {
        this.priceLoading = true;
        this.stockForm.patchValue({ name: '' }); // Clear previous name
        return this.stockService.getPrice(symbol).pipe(
          catchError(err => {
            console.error(err);
            this.priceLoading = false;
            return of(null);
          })
        );
      })
    ).subscribe(result => {
      this.priceLoading = false;
      if (result) {
        this.stockForm.patchValue({
          symbol: result.symbol, // Update symbol in case search was by name
          buyPrice: result.price,
          name: result.name
        });
      }
    });
  }

  onSave(): void {
    if (this.stockForm.valid) {
      const formValue = this.stockForm.value;
      // Ensure date is string format YYYY-MM-DD
      const date = new Date(formValue.buyDate);
      const formattedDate = date.toISOString().split('T')[0];

      const stockData = {
        ...formValue,
        buyDate: formattedDate
      };

      if (this.isEditMode && this.existingId) {
        this.stockService.updateStock(this.existingId, stockData).subscribe(res => {
          this.dialogRef.close(true);
        });
      } else {
        this.stockService.addStock(stockData).subscribe(res => {
          this.dialogRef.close(true);
        });
      }
    }
  }

  cancel() {
    this.dialogRef.close();
  }
}
