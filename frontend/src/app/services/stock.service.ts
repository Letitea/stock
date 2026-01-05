import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface StockHolding {
  id?: number;
  symbol: string;
  name?: string;
  buyDate: string;
  buyPrice: number;
  quantity: number;
  currentPrice?: number;
  gainLoss?: number;
  gainLossPercent?: number;
}

export interface IndividualRisk {
  symbol: string;
  name?: string;
  riskLevel: string;
  description: string;
  attributes: string[];
  composition: string;
  news: { title: string, date: string }[];
  trend: { direction: string, reason: string };
}

export interface Recommendation {
  symbol: string;
  name: string;
  sector: string;
  price: number;
  reason: string;
}

export interface Transaction {
  id: number;
  symbol: string;
  name: string;
  type: string;
  quantity: number;
  price: number;
  date: string;
  total: number;
  gain?: number;
}

export interface RiskAnalysis {
  totalHoldings: number;
  diversity: { category: string, percentage: number }[];
  volatility: string;
  individualRisks: IndividualRisk[];
  comprehensiveAnalysis?: string;
  recommendations?: Recommendation[];
}

@Injectable({
  providedIn: 'root'
})
export class StockService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) { }

  getPortfolio(): Observable<StockHolding[]> {
    return this.http.get<StockHolding[]>(`${this.apiUrl}/portfolio`);
  }

  addStock(stock: StockHolding): Observable<StockHolding> {
    return this.http.post<StockHolding>(`${this.apiUrl}/stocks`, stock);
  }

  updateStock(id: number, stock: StockHolding): Observable<StockHolding> {
    return this.http.put<StockHolding>(`${this.apiUrl}/stocks/${id}`, stock);
  }

  deleteStock(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/stocks/${id}`);
  }

  getRiskAnalysis(): Observable<RiskAnalysis> {
    return this.http.get<RiskAnalysis>(`${this.apiUrl}/risk`);
  }

  getPrice(symbol: string): Observable<{ symbol: string, price: number, name?: string }> {
    return this.http.get<{ symbol: string, price: number, name?: string }>(`${this.apiUrl}/price/${symbol}`);
  }

  sellStock(sellData: { id: number, price: number, date: string, quantity: number }): Observable<any> {
    return this.http.post(`${this.apiUrl}/sell`, sellData);
  }

  recordDividend(dividendData: { id: number, pricePerShare: number, date: string }): Observable<any> {
    return this.http.post(`${this.apiUrl}/dividend`, dividendData);
  }

  getHistory(): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${this.apiUrl}/history`);
  }
}
