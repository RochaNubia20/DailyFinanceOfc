import { format } from 'date-fns';
import { CATEGORIES } from '../constants/types';
const formatCurrency = (value) => {
  try {
    const n = Number(value) || 0;
    return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  } catch (e) {
    return `R$ ${String(value)}`;
  }
};

const pdfService = {

  getCategoryInfo(id) {
    return CATEGORIES.find(cat => cat.id === id) || { icon: '📌', color: '#B4A7D6', name: 'Outro' };
  },

  generateHtmlReport(transactions = [], summary = {}, periodLabel = 'Último Mês') {
    const { totalIncome = 0, totalExpense = 0, balance = 0, categoriesSummary = [] } = summary;
    const timestamp = format(new Date(), 'dd/MM/yyyy HH:mm');

    const transactionRows = transactions.map(tx => {
      const isIncome = tx.type === 'income';
      const category = this.getCategoryInfo(tx.category);
      const amountColor = isIncome ? '#047857' : '#DC2626';
      const sign = isIncome ? '+' : '-';

      return `
        <tr>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E5E7EB;">${format(new Date(tx.date), 'dd/MM/yyyy')}</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E5E7EB;">${tx.title || 'Transação'}</td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E5E7EB; color: ${category.color}; font-weight: 500;">
            ${category.name}
          </td>
          <td style="padding: 12px 10px; border-bottom: 1px solid #E5E7EB; text-align: right; font-weight: 600; color: ${amountColor};">
            ${sign} R$ ${Math.abs(tx.amount).toFixed(2)}
          </td>
        </tr>
      `;
    }).join('');

    const categorySummaryHtml = categoriesSummary
      .filter(cat => cat.expense > 0)
      .sort((a, b) => b.expense - a.expense)
      .map(cat => `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; padding: 8px; border-bottom: 1px dashed #EEE;">
            <span style="font-weight: 600; color: #1F2937; display: flex; align-items: center;">
              <span style="display: inline-block; width: 12px; height: 12px; background-color: ${this.getCategoryInfo(cat.id).color}; border-radius: 50%; margin-right: 8px;"></span>
              ${this.getCategoryInfo(cat.id).name}
            </span>
            <span style="font-weight: 700; color: #4B5563;">R$ ${cat.expense.toFixed(2)}</span>
        </div>
    `).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; padding: 20px; color: #1F2937; line-height: 1.5; background-color: #FFFFFF; }
          .container { max-width: 100%; margin: 0 auto; }
          
          /* Header */
          header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #F3F4F6; padding-bottom: 20px; }
          h1 { color: #5B21B6; margin: 0 0 10px 0; font-size: 28px; letter-spacing: -0.5px; }
          .meta-info { color: #6B7280; font-size: 14px; }
          
          /* Section Headers */
          h2 { color: #111827; border-left: 4px solid #7C3AED; padding-left: 12px; margin-top: 40px; margin-bottom: 20px; font-size: 20px; font-weight: 700; }
          
          /* Summary Cards */
          .summary-grid { display: flex; gap: 15px; margin-bottom: 40px; }
          .card { flex: 1; padding: 20px; border-radius: 12px; background-color: #F9FAFB; border: 1px solid #E5E7EB; text-align: center; }
          .card-label { font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; color: #6B7280; margin-bottom: 8px; font-weight: 600; }
          .card-value { font-size: 24px; font-weight: 800; }
          .income { color: #047857; background-color: #ECFDF5; border-color: #A7F3D0; }
          .expense { color: #DC2626; background-color: #FEF2F2; border-color: #FECACA; }
          .balance { color: #5B21B6; background-color: #F5F3FF; border-color: #DDD6FE; }

          /* Category Summary */
          .category-box { background: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 12px; padding: 20px; }

          /* Transactions Table */
          table { width: 100%; border-collapse: collapse; font-size: 14px; }
          th { background-color: #F3F4F6; color: #374151; font-weight: 600; text-transform: uppercase; font-size: 12px; padding: 12px 10px; text-align: left; border-bottom: 2px solid #E5E7EB; }
          tr:last-child td { border-bottom: none; }
          
          /* Footer */
          .footer { margin-top: 50px; text-align: center; font-size: 12px; color: #9CA3AF; border-top: 1px solid #F3F4F6; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="container">
          <header>
            <h1>Relatório Financeiro</h1>
            <div class="meta-info">
              <strong>Período:</strong> ${periodLabel} &nbsp;|&nbsp; 
              <strong>Gerado em:</strong> ${timestamp}
            </div>
          </header>
          
          <h2>Visão Geral</h2>
          <div class="summary-grid">
            <div class="card income">
              <div class="card-label">Renda Total</div>
              <div class="card-value">${formatCurrency(totalIncome)}</div>
            </div>
            <div class="card expense">
              <div class="card-label">Despesa Total</div>
              <div class="card-value">${formatCurrency(totalExpense)}</div>
            </div>
            <div class="card balance">
              <div class="card-label">Saldo Líquido</div>
              <div class="card-value">${formatCurrency(balance)}</div>
            </div>
          </div>

          <h2>Resumo por Categoria</h2>
          <div class="category-box">
              ${categorySummaryHtml || '<p style="text-align:center; color:#6B7280;">Nenhuma despesa registrada no período.</p>'}
          </div>

          <h2>Detalhamento das Transações (${transactions.length})</h2>
          <table>
            <thead>
              <tr>
                <th style="width: 20%">Data</th>
                <th style="width: 35%">Descrição</th>
                <th style="width: 20%">Categoria</th>
                <th style="width: 25%; text-align: right;">Valor</th>
              </tr>
            </thead>
            <tbody>
              ${transactionRows || '<tr><td colspan="4" style="text-align:center; padding: 20px; color:#6B7280;">Nenhuma transação encontrada.</td></tr>'}
            </tbody>
          </table>
          
          <div class="footer">
            Gerado automaticamente pelo aplicativo Daily Finance
          </div>
        </div>
      </body>
      </html>
    `;
  },
};

export default pdfService;