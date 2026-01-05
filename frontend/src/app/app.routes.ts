import { Routes } from '@angular/router';
import { PortfolioComponent } from './components/portfolio/portfolio.component';
import { RiskComponent } from './components/risk/risk.component';
import { HistoryComponent } from './components/history/history.component';

export const routes: Routes = [
    { path: '', component: PortfolioComponent },
    { path: 'portfolio', component: PortfolioComponent },
    { path: 'risk', component: RiskComponent },
    { path: 'history', component: HistoryComponent }
];
