const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const acquireDatabase = require('./db/mongoose');

const app = express();
const isWorkerRuntime = globalThis.__CLOUDFLARE_WORKER__ === true;

function logDatabaseError(label, error) {
  const message = error && error.message
    ? error.message.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, '[redacted MongoDB URI]')
    : 'Unknown database error';

  console.error(label, {
    name: error && error.name,
    code: error && error.code,
    message,
  });
}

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

app.get(['/health', '/healthz'], (req, res) => {
  res.status(200).send({
    status: 'ok',
    runtime: isWorkerRuntime ? 'cloudflare-worker' : 'node',
  });
});

app.use((req, res, next) => {
  if (!isWorkerRuntime) {
    next();
    return;
  }

  acquireDatabase().then(
    (releaseDatabase) => {
      let responseEnded = false;
      const endResponse = res.end;

      const release = () => releaseDatabase().catch((error) => {
        logDatabaseError('MongoDB disconnect failed', error);
      });

      res.end = function (...args) {
        if (responseEnded) {
          return res;
        }

        responseEnded = true;
        release().then(() => {
          try {
            endResponse.apply(res, args);
          } catch (error) {
            logDatabaseError('HTTP response finalization failed', error);
          }
        });
        return res;
      };

      res.once('close', () => {
        if (!responseEnded) {
          release();
        }
      });

      next();
    },
    (error) => {
      logDatabaseError('MongoDB connection failed', error);
      next(error);
    },
  );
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
