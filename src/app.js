const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const connectDatabase = require('./db/mongoose');

const app = express();

// Load all routers.
const productRouter = require('./routers/product');
const clientRouter = require('./routers/client');
const orderRouter = require('./routers/order');
const supplierRouter = require('./routers/supplier');
const inventoryMoveHeaderRouter = require('./routers/inventoryMoveHeader');
const stockMovementRouter = require('./routers/stockMovement');
const userRouter = require('./routers/user');
const storeRouter = require('./routers/store');
const invoiceHeaderRouter = require('./routers/invoiceHeader');
const purchaseHeaderRouter = require('./routers/purchaseHeader');
const dailyJournalRouter = require('./routers/dailyJournal');
const productPerStoreRouter = require('./routers/productPerStore');
const chartAccountsRouter = require('./routers/chartAccounts');
const settingRouter = require('./routers/settings');
const bankInvoiceRouter = require('./routers/bankInvoice');
const bankRouter = require('./routers/bank');
const transferAccount = require('./routers/accountTransferHeader');
const expenseType = require('./routers/expensesType');
const employee = require('./routers/employee');
const expenseHeader = require('./routers/expenseHeader');
const customerProducts = require('./routers/customerProducts');
const supplierProducts = require('./routers/supplierProduct');

app.use(bodyParser.json());
app.use(cors());
app.use((req, res, next) => {
  connectDatabase().then(() => next(), next);
});

app.use(productRouter);
app.use(clientRouter);
app.use(orderRouter);
app.use(supplierRouter);
app.use(inventoryMoveHeaderRouter);
app.use(stockMovementRouter);
app.use(userRouter);
app.use(storeRouter);
app.use(invoiceHeaderRouter);
app.use(purchaseHeaderRouter);
app.use(dailyJournalRouter);
app.use(productPerStoreRouter);
app.use(chartAccountsRouter);
app.use(settingRouter);
app.use(bankInvoiceRouter);
app.use(bankRouter);
app.use(transferAccount);
app.use(expenseType);
app.use(employee);
app.use(expenseHeader);
app.use(customerProducts);
app.use(supplierProducts);

module.exports = app;
