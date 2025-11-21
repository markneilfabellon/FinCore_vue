<script setup>
import { ref, computed, onMounted } from 'vue'
import { useDataStore } from '../stores/dataStore'
import jsPDF from 'jspdf'
import * as XLSX from 'xlsx'
import { useToast } from 'vue-toastification'

const dataStore = useDataStore()
const toast = useToast()

const selectedMonth = ref(new Date().getMonth() + 1)
const selectedYear = ref(new Date().getFullYear())

onMounted(() => {
  dataStore.fetchSales()
  dataStore.fetchExpenses()
})

const filteredSales = computed(() => {
  return dataStore.sales.filter(sale => {
    const saleDate = new Date(sale.date)
    return saleDate.getMonth() + 1 === selectedMonth.value && saleDate.getFullYear() === selectedYear.value
  })
})

const filteredExpenses = computed(() => {
  return dataStore.expenses.filter(expense => {
    const expenseDate = new Date(expense.date)
    return expenseDate.getMonth() + 1 === selectedMonth.value && expenseDate.getFullYear() === selectedYear.value
  })
})

const totalSales = computed(() => filteredSales.value.reduce((sum, sale) => sum + sale.amount, 0))
const totalExpenses = computed(() => filteredExpenses.value.reduce((sum, expense) => sum + expense.amount, 0))
const netProfit = computed(() => totalSales.value - totalExpenses.value)

const generateIncomeStatement = () => {
  return {
    period: `${selectedMonth.value}/${selectedYear.value}`,
    totalSales: totalSales.value,
    totalExpenses: totalExpenses.value,
    netProfit: netProfit.value,
    salesBreakdown: filteredSales.value.reduce((acc, sale) => {
      acc[sale.category] = (acc[sale.category] || 0) + sale.amount
      return acc
    }, {}),
    expensesBreakdown: filteredExpenses.value.reduce((acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount
      return acc
    }, {})
  }
}

const exportToPDF = () => {
  const statement = generateIncomeStatement()
  const doc = new jsPDF()

  doc.setFontSize(20)
  doc.text('Income Statement', 20, 30)

  doc.setFontSize(14)
  doc.text(`Period: ${statement.period}`, 20, 50)

  doc.setFontSize(12)
  doc.text(`Total Sales: $${statement.totalSales.toFixed(2)}`, 20, 70)
  doc.text(`Total Expenses: $${statement.totalExpenses.toFixed(2)}`, 20, 85)
  doc.text(`Net Profit: $${statement.netProfit.toFixed(2)}`, 20, 100)

  let yPos = 120
  doc.text('Sales Breakdown:', 20, yPos)
  yPos += 15
  Object.entries(statement.salesBreakdown).forEach(([category, amount]) => {
    doc.text(`${category}: $${amount.toFixed(2)}`, 30, yPos)
    yPos += 15
  })

  yPos += 10
  doc.text('Expenses Breakdown:', 20, yPos)
  yPos += 15
  Object.entries(statement.expensesBreakdown).forEach(([category, amount]) => {
    doc.text(`${category}: $${amount.toFixed(2)}`, 30, yPos)
    yPos += 15
  })

  doc.save(`income_statement_${statement.period}.pdf`)
  toast.success('PDF exported successfully!')
}

const exportToExcel = () => {
  const statement = generateIncomeStatement()

  const salesData = filteredSales.value.map(sale => ({
    Date: sale.date,
    Amount: sale.amount,
    Category: sale.category,
    Branch: sale.branch,
    Description: sale.description
  }))

  const expensesData = filteredExpenses.value.map(expense => ({
    Date: expense.date,
    Amount: expense.amount,
    Category: expense.category,
    Description: expense.description
  }))

  const summaryData = [{
    Period: statement.period,
    TotalSales: statement.totalSales,
    TotalExpenses: statement.totalExpenses,
    NetProfit: statement.netProfit
  }]

  const workbook = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(summaryData), 'Summary')
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(salesData), 'Sales')
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(expensesData), 'Expenses')

  XLSX.writeFile(workbook, `financial_report_${statement.period}.xlsx`)
  toast.success('Excel file exported successfully!')
}

const months = [
  { value: 1, name: 'January' },
  { value: 2, name: 'February' },
  { value: 3, name: 'March' },
  { value: 4, name: 'April' },
  { value: 5, name: 'May' },
  { value: 6, name: 'June' },
  { value: 7, name: 'July' },
  { value: 8, name: 'August' },
  { value: 9, name: 'September' },
  { value: 10, name: 'October' },
  { value: 11, name: 'November' },
  { value: 12, name: 'December' }
]

const years = []
for (let i = new Date().getFullYear(); i >= 2020; i--) {
  years.push(i)
}
</script>

<template>
  <div class="reports">
    <h2>Reports</h2>

    <div class="report-controls">
      <div class="control-group">
        <label>Month:</label>
        <select v-model="selectedMonth">
          <option v-for="month in months" :key="month.value" :value="month.value">{{ month.name }}</option>
        </select>
      </div>
      <div class="control-group">
        <label>Year:</label>
        <select v-model="selectedYear">
          <option v-for="year in years" :key="year" :value="year">{{ year }}</option>
        </select>
      </div>
    </div>

    <div class="income-statement">
      <h3>Income Statement - {{ months.find(m => m.value === selectedMonth).name }} {{ selectedYear }}</h3>

      <div class="statement-summary">
        <div class="summary-item">
          <h4>Total Sales</h4>
          <p class="amount">${{ totalSales.toFixed(2) }}</p>
        </div>
        <div class="summary-item">
          <h4>Total Expenses</h4>
          <p class="amount">${{ totalExpenses.toFixed(2) }}</p>
        </div>
        <div class="summary-item" :class="{ 'profit': netProfit >= 0, 'loss': netProfit < 0 }">
          <h4>Net Profit</h4>
          <p class="amount">${{ netProfit.toFixed(2) }}</p>
        </div>
      </div>

      <div class="breakdown">
        <div class="breakdown-section">
          <h4>Sales Breakdown</h4>
          <ul>
            <li v-for="(amount, category) in generateIncomeStatement().salesBreakdown" :key="category">
              {{ category }}: ${{ amount.toFixed(2) }}
            </li>
          </ul>
        </div>
        <div class="breakdown-section">
          <h4>Expenses Breakdown</h4>
          <ul>
            <li v-for="(amount, category) in generateIncomeStatement().expensesBreakdown" :key="category">
              {{ category }}: ${{ amount.toFixed(2) }}
            </li>
          </ul>
        </div>
      </div>

      <div class="export-buttons">
        <button @click="exportToPDF" class="export-btn pdf-btn">Export to PDF</button>
        <button @click="exportToExcel" class="export-btn excel-btn">Export to Excel</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.reports {
  max-width: 1200px;
  margin: 0 auto;
}

.report-controls {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
  display: flex;
  gap: 1rem;
  align-items: center;
}

.control-group {
  display: flex;
  flex-direction: column;
}

label {
  margin-bottom: 0.5rem;
  font-weight: bold;
}

select {
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.income-statement {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.statement-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.summary-item {
  text-align: center;
  padding: 1rem;
  border: 1px solid #eee;
  border-radius: 4px;
}

.summary-item.profit {
  border-color: #27ae60;
}

.summary-item.loss {
  border-color: #e74c3c;
}

.amount {
  font-size: 1.5rem;
  font-weight: bold;
  margin-top: 0.5rem;
}

.breakdown {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 2rem;
}

.breakdown-section h4 {
  margin-bottom: 1rem;
  color: #34495e;
}

.breakdown ul {
  list-style: none;
  padding: 0;
}

.breakdown li {
  padding: 0.5rem 0;
  border-bottom: 1px solid #eee;
}

.export-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.export-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: bold;
}

.pdf-btn {
  background-color: #e74c3c;
  color: white;
}

.pdf-btn:hover {
  background-color: #c0392b;
}

.excel-btn {
  background-color: #27ae60;
  color: white;
}

.excel-btn:hover {
  background-color: #229954;
}

@media (max-width: 768px) {
  .report-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .breakdown {
    grid-template-columns: 1fr;
  }
}
</style>
