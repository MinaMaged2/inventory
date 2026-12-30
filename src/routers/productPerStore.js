const express = require("express");
const router = new express.Router();
const ProductPerStore = require("../models/productPerStore");
const { ObjectId } = require('mongodb');

function addProductDefaults(productPerStores) {
  return productPerStores.map((productPerStore) => {
    const product = productPerStore.productID;
    if (product && product.alertLimit === undefined) {
      product.alertLimit = 5;
    }
    return productPerStore;
  });
}

router.post("/addProductPerStore", async (req, res) => {
  const quantity = req.body.quantity;
  const storeID = req.body.storeID;
  const productID = req.body.productID;

  try {
    if (!quantity || !storeID || !productID) {
      throw new Error("miss_data");
    }

    const productPerStore = new ProductPerStore({
      quantity,
      storeID,
      productID,
    });

    await productPerStore.save();
    res.status(200).send({ productPerStore });
  } catch (e) {
    console.log(e.message);
    if (e.message === "miss_data") {
      res.status(400).send({ message: "there are messing data" });
    } else {
      res.status(400).send({ message: "an error has occurred" });
    }
  }
});

// get all products
router.get("/productPerStore/:storeId", async (req, res) => {
  const storeID = req.params.storeId;
  const finished = req.query.finished;
  console.log(finished, "sf");
  try {
    if (storeID === "0") {
      let products;
      if (finished == "false") {
        products = addProductDefaults(await ProductPerStore.find({
          quantity: { $gte: 0.01 },
        })
          .populate({ path: "productID", options: { sort: { CreatedAt: 1 } } })
          .populate("storeID")
          .lean());
        res.status(200).send({ products });
        return;
      }
      products = addProductDefaults(await ProductPerStore.find({})
        .populate({ path: "productID", options: { sort: { name: -1 } } })
        .populate("storeID")
        .lean());
      res.status(200).send({ products });
    } else {
      let products;
      if (finished == "false") {
        products = addProductDefaults(await ProductPerStore.find({
          quantity: { $gte: 0.01 },
          storeID: storeID,
        })
          .populate({ path: "productID", options: { sort: { name: -1 } } })
          .lean());
        res.status(200).send({ products });
        return;
      }

      products = addProductDefaults(await ProductPerStore.find({ storeID })
        .populate({
          path: "productID",
          options: { sort: { name: -1 } },
        })
        .lean());
      res.status(200).send({ products });
    }
  } catch (e) {
    console.log(e);
    res.status(400).send({ message: "an error has occurred" });
  }
});

// get all products near to finish
router.get("/nearToFinish/:storeId", async (req, res) => {
  const storeID = req.params.storeId;
  const finished = req.query.finished;
  console.log(finished);
  try {
    if (storeID === "0") {
      let products;
      if (finished == "false") {
        // products = await ProductPerStore.find({
        //   quantity: { $lte: 5},
        // })
        //   .populate("productID")
        //   .populate("storeID");

        products = await ProductPerStore.aggregate([
          {
            $lookup: {
              from: "products",
              localField: "productID",
              foreignField: "_id",
              as: "productInfo",
            },
          },
          {
            $unwind: "$productInfo", // Unwind the product array
          },
          {
            $match: {
              $expr: {
                $lt: ["$quantity", "$productInfo.alertLimit"],
              },
            },
          },
          {
            $lookup: {
              from: "stores",
              localField: "storeID",
              foreignField: "_id",
              as: "storeInfo",
            },
          },
          {
            $unwind: "$storeInfo", // Unwind the store array
          },
          {
            $project: {
              quantity: 1,
              productID: "$productInfo",
              storeID: "$storeInfo",
              productPerStoreID: 1,
            },
          },
        ]);
        res.status(200).send({ products });
        return;
      }
      products = await ProductPerStore.find({})
        .populate("productID")
        .populate("storeID");
      res.status(200).send({ products });
    } else {
      let products;
      if (finished == "false") {
        // products = await ProductPerStore.find({
        //   quantity: { $lte: 5 },
        //   storeID: storeID,
        // }).populate("productID");
        products = await ProductPerStore.aggregate([
          {
            $lookup: {
              from: "products",
              localField: "productID",
              foreignField: "_id",
              as: "productInfo",
            },
          },
          {
            $unwind: "$productInfo", // Unwind the product array
          },
          {
            $match: {
              $expr: {
                $lt: ["$quantity", "$productInfo.alertLimit"],
              },
            },
          },
          {
            $lookup: {
              from: "stores",
              localField: "storeID",
              foreignField: "_id",
              as: "storeInfo",
            },
          },
          {
            $unwind: "$storeInfo", // Unwind the store array
          },
          {
            $match: {
              $expr: {
                $eq: ["$storeInfo._id", new ObjectId(storeID)],
              },
            },
          },
          {
            $project: {
              quantity: 1,
              productID: "$productInfo",
              storeID: "$storeInfo",
              productPerStoreID: 1,
            },
          },
        ]);
        res.status(200).send({ products });
        return;
      }

      products = await ProductPerStore.find({ storeID }).populate("productID");
      res.status(200).send({ products });
    }
  } catch (e) {
    console.log(e);
    res.status(400).send({ message: "an error has occurred" });
  }
});

// get products per store values
router.post("/productsPerStore/:storeID", async (req, res) => {
  const storeID = req.params.storeID;
  const productsIDs = req.body.products;

  try {
    const productsPerStore = await ProductPerStore.find({
      storeID,
      productID: {
        $in: productsIDs,
      },
    });

    if (!productsPerStore) {
      throw new Error("no_product");
    }

    res.status(200).send({ productsPerStore });
  } catch (e) {
    if (e.message === "no_product") {
      res.status(400).send({ message: "لا يوجد منتج" });
    } else {
      res.status(400).send({ message: "حدث خطأ ما" });
    }
  }
});

module.exports = router;
